"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Room } from "./Room";
import { FrontArea } from "./FrontArea";
import { StudentDesk } from "./StudentDesk";
import { PersonFigure } from "./PersonFigure";
import { CeilingFan } from "./CeilingFan";
import { FluorescentLight } from "./FluorescentLight";
import { TopDownCameraRig } from "./TopDownCameraRig";
import {
  roomDimensions,
  seatPosition,
  unassignedStudentPosition,
} from "./layout-geometry";
import { clusterStudentsByGroup } from "./group-seating";
import {
  AVATAR_PRESETS,
  findAvatarPreset,
  listAvatarPresets,
} from "@/lib/avatar-presets";
import { setStudentAvatarAction } from "@/actions/avatar";
import { GENDER_LABELS } from "@/lib/labels";
import { groupColor } from "@/lib/group-colors";
import { Button } from "@/components/ui/button";
import { ColorSwatchPicker } from "@/components/classroom/color-swatch-picker";
import { toast } from "sonner";
import type { SceneData } from "./types";

type ClassroomExplorerProps = {
  sceneData: SceneData;
  showGroupColors?: boolean;
};

export function ClassroomExplorer({
  sceneData,
  showGroupColors = false,
}: ClassroomExplorerProps) {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null,
  );
  const [isPending, startTransition] = useTransition();
  const [topDown, setTopDown] = useState(false);
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  function handleResetView() {
    const controls = controlsRef.current;
    if (!controls) return;
    // Không dùng controls.reset(): three-stdlib chụp target0 = (0,0,0) ngay
    // trong constructor, trước khi prop `target` của JSX kịp gán — reset()
    // trả đúng vị trí camera nhưng lại nhìn về gốc tọa độ thay vì tâm phòng.
    // Tự set cả 2 giá trị để khớp đúng camera mặc định bên dưới.
    controls.object.position.set(
      width * 0.32,
      Math.max(width, depth) * 0.42,
      depth * 0.06,
    );
    controls.target.set(0, 0.9, depth / 2);
    controls.update();
  }

  function handleToggleTopDown() {
    if (topDown) handleResetView();
    setTopDown(!topDown);
  }

  const { width, depth } = roomDimensions(sceneData.rows, sceneData.columns);

  // Chỉ dùng để XEM trực quan trong màn hình Chia nhóm — không ghi đè sơ đồ
  // chỗ ngồi thật. Học sinh chưa có nhóm vẫn hiển thị theo seatId thật/khu chờ.
  const clusterSeatByStudentId = useMemo(
    () =>
      showGroupColors
        ? clusterStudentsByGroup(sceneData.students, sceneData.seats)
        : null,
    [showGroupColors, sceneData],
  );

  const studentsBySeat = useMemo(() => {
    const map = new Map<string, typeof sceneData.students>();
    for (const student of sceneData.students) {
      const seatId = clusterSeatByStudentId?.get(student.id) ?? student.seatId;
      if (!seatId) continue;
      const list = map.get(seatId) ?? [];
      list.push(student);
      map.set(seatId, list);
    }
    return map;
  }, [sceneData, clusterSeatByStudentId]);

  const unassignedStudents = useMemo(
    () =>
      sceneData.students.filter(
        (student) =>
          !(clusterSeatByStudentId?.get(student.id) ?? student.seatId),
      ),
    [sceneData, clusterSeatByStudentId],
  );

  const selectedStudent = sceneData.students.find(
    (student) => student.id === selectedStudentId,
  );

  const teacherPreset =
    findAvatarPreset(sceneData.teacherAvatarId) ?? AVATAR_PRESETS[6];

  function submitAvatarChange(avatarId: string, outfitColor?: string) {
    if (!selectedStudent) return;
    startTransition(async () => {
      const formData = new FormData();
      formData.set("avatarId", avatarId);
      if (outfitColor !== undefined) formData.set("outfitColor", outfitColor);
      const result = await setStudentAvatarAction(
        sceneData.classId,
        selectedStudent.id,
        { status: "idle" },
        formData,
      );
      if (result.status === "error") {
        toast.error(result.message ?? "Cập nhật nhân vật thất bại");
      } else {
        toast.success("Đã cập nhật nhân vật");
      }
    });
  }

  function handleSelectAvatar(avatarId: string) {
    submitAvatarChange(avatarId);
  }

  function handleSelectColor(color: string) {
    if (!selectedStudent) return;
    submitAvatarChange(selectedStudent.avatarId, color);
  }

  function handleResetColor() {
    if (!selectedStudent) return;
    submitAvatarChange(selectedStudent.avatarId, "");
  }

  return (
    <div className="bg-accent/20 relative h-[640px] w-full overflow-hidden rounded-xl border">
      <Canvas
        className="h-full w-full"
        shadows={false}
        dpr={[1, 1.5]}
        camera={{
          position: [width * 0.32, Math.max(width, depth) * 0.42, depth * 0.06],
          fov: 50,
        }}
        onPointerMissed={() => setSelectedStudentId(null)}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[3, 6, 2]} intensity={0.5} />

        <TopDownCameraRig
          active={topDown}
          width={width}
          depth={depth}
          controlsRef={controlsRef}
        />
        <Room width={width} depth={depth} />
        <FrontArea />
        {teacherPreset && (
          <group position={[0, 0, 1.1]} rotation={[0, Math.PI, 0]}>
            <PersonFigure
              preset={teacherPreset}
              name={sceneData.teacherName}
              outfitColor={sceneData.teacherOutfitColor}
            />
          </group>
        )}

        <CeilingFan position={[0, 2.8, depth / 2]} />
        <FluorescentLight position={[-width / 4, 3, depth / 3]} />
        <FluorescentLight position={[width / 4, 3, (depth * 2) / 3]} />

        {sceneData.seats.map((seat) => {
          const [x, y, z] = seatPosition(
            seat.row,
            seat.column,
            sceneData.columns,
          );
          const occupants = studentsBySeat.get(seat.id) ?? [];
          const seatSpan = 0.5 * Math.max(seat.capacity, 1) + 0.3;
          return (
            <group key={seat.id} position={[x, y, z]}>
              <StudentDesk capacity={seat.capacity} />
              {occupants.map((student, index) => {
                const preset =
                  findAvatarPreset(student.avatarId) ??
                  listAvatarPresets("STUDENT", student.gender)[0];
                if (!preset) return null;
                const seatCount = Math.max(seat.capacity, 1);
                const offsetX =
                  -seatSpan / 2 +
                  0.25 +
                  (index * (seatSpan - 0.5)) / Math.max(seatCount - 1, 1);
                return (
                  <group
                    key={student.id}
                    position={[seatCount > 1 ? offsetX : 0, 0, 0.35]}
                  >
                    <PersonFigure
                      preset={preset}
                      name={student.fullName}
                      outfitColor={student.outfitColor}
                      selected={student.id === selectedStudentId}
                      ringColor={
                        showGroupColors ? groupColor(student.groupIndex) : null
                      }
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedStudentId(student.id);
                      }}
                    />
                  </group>
                );
              })}
            </group>
          );
        })}

        {unassignedStudents.length > 0 && (
          <group position={[0, 0, depth - 0.8]}>
            {unassignedStudents.map((student, index) => {
              const preset =
                findAvatarPreset(student.avatarId) ??
                listAvatarPresets("STUDENT", student.gender)[0];
              if (!preset) return null;
              const position = unassignedStudentPosition(
                index,
                unassignedStudents.length,
                width,
              );
              return (
                <group key={student.id} position={position}>
                  <PersonFigure
                    preset={preset}
                    name={student.fullName}
                    outfitColor={student.outfitColor}
                    selected={student.id === selectedStudentId}
                    ringColor={
                      showGroupColors ? groupColor(student.groupIndex) : null
                    }
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedStudentId(student.id);
                    }}
                  />
                </group>
              );
            })}
          </group>
        )}

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableRotate={!topDown}
          target={[0, 0.9, depth / 2]}
          minDistance={Math.max(3, Math.min(width, depth) * 0.35)}
          maxDistance={Math.max(width, depth) * 1.3}
          minPolarAngle={topDown ? 0 : 0.2}
          maxPolarAngle={Math.PI / 2.1}
          onChange={(e) => {
            // Giới hạn bán kính hình cầu (min/maxDistance) không đủ để chặn
            // camera xuyên tường: phòng là hình hộp chữ nhật, cùng 1 bán kính
            // có thể an toàn ở góc phương vị này nhưng lọt ra ngoài tường ở
            // góc phương vị khác (xem ghi chú debug trong ledger kế hoạch).
            // Clamp trực tiếp theo đúng hình dạng phòng thay vì chỉ theo bán kính.
            const controls = e?.target;
            const cam = controls?.object;
            if (!cam) return;
            const margin = 0.5;
            const halfWidth = width / 2 - margin;
            const clampedX = Math.min(
              halfWidth,
              Math.max(-halfWidth, cam.position.x),
            );
            const clampedZ = Math.min(
              depth - margin,
              Math.max(margin, cam.position.z),
            );
            if (clampedX !== cam.position.x || clampedZ !== cam.position.z) {
              cam.position.x = clampedX;
              cam.position.z = clampedZ;
              controls.update();
            }
          }}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between gap-3 p-3">
        <div className="pointer-events-auto flex justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="bg-background/90 shadow backdrop-blur-sm"
            onClick={handleResetView}
          >
            Đặt lại góc nhìn
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="bg-background/90 shadow backdrop-blur-sm"
            onClick={handleToggleTopDown}
          >
            {topDown ? "Thoát xem từ trên" : "Xem từ trên xuống"}
          </Button>
        </div>

        {selectedStudent ? (
          <div className="bg-background/95 pointer-events-auto ml-auto flex w-full max-w-xs flex-col gap-3 rounded-xl border p-4 shadow-lg backdrop-blur-sm">
            <div>
              <p className="font-medium">{selectedStudent.fullName}</p>
              <p className="text-muted-foreground text-sm">
                {GENDER_LABELS[selectedStudent.gender]}
                {selectedStudent.seatId ? "" : " · Chưa có chỗ ngồi"}
              </p>
            </div>
            <p className="text-sm font-medium">Tùy chỉnh nhân vật</p>
            <div className="grid grid-cols-3 gap-2">
              {listAvatarPresets("STUDENT", selectedStudent.gender).map(
                (preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isPending}
                    onClick={() => handleSelectAvatar(preset.id)}
                    className={`flex flex-col items-center gap-1 rounded-lg border p-2 text-xs transition-colors ${
                      selectedStudent.avatarId === preset.id
                        ? "border-primary bg-primary/10"
                        : "hover:bg-accent"
                    }`}
                  >
                    <span
                      className="size-6 rounded-full border"
                      style={{ backgroundColor: preset.outfitColor }}
                    />
                    {preset.label.replace(/^Học sinh (nam|nữ) /, "")}
                  </button>
                ),
              )}
            </div>

            <ColorSwatchPicker
              disabled={isPending}
              isCustom={selectedStudent.outfitColor !== null}
              currentColor={
                selectedStudent.outfitColor ??
                (
                  findAvatarPreset(selectedStudent.avatarId) ??
                  listAvatarPresets("STUDENT", selectedStudent.gender)[0]
                )?.outfitColor ??
                "#000000"
              }
              onSelect={handleSelectColor}
              onReset={handleResetColor}
            />

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedStudentId(null)}
            >
              Đóng
            </Button>
          </div>
        ) : (
          <div className="bg-background/90 text-muted-foreground pointer-events-auto ml-auto max-w-xs rounded-xl border border-dashed p-3 text-sm shadow backdrop-blur-sm">
            Nhấp vào một học sinh trong lớp học 3D để xem thông tin và tùy chỉnh
            nhân vật.
          </div>
        )}
      </div>
    </div>
  );
}
