"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { toast } from "sonner";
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
import { findAvatarPreset, listAvatarPresets } from "@/lib/avatar-presets";
import { commitSeatChangesAction } from "@/actions/seat";
import { Button } from "@/components/ui/button";
import type { SceneData } from "./types";

type SeatingEditorProps = {
  sceneData: SceneData;
};

function buildSeatMap(sceneData: SceneData): Record<string, string | null> {
  const map: Record<string, string | null> = {};
  for (const student of sceneData.students) {
    map[student.id] = student.seatId;
  }
  return map;
}

export function SeatingEditor({ sceneData }: SeatingEditorProps) {
  const [pending, setPending] = useState(() => buildSeatMap(sceneData));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();
  const [topDown, setTopDown] = useState(false);
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);

  function handleResetView() {
    const controls = controlsRef.current;
    if (!controls) return;
    // Xem ghi chú tương ứng trong ClassroomExplorer.tsx.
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

  const original = useMemo(() => buildSeatMap(sceneData), [sceneData]);
  const { width, depth } = roomDimensions(sceneData.rows, sceneData.columns);

  const hasChanges = sceneData.students.some(
    (student) => pending[student.id] !== original[student.id],
  );

  const studentsBySeat = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const student of sceneData.students) {
      const seatId = pending[student.id];
      if (!seatId) continue;
      const list = map.get(seatId) ?? [];
      list.push(student.id);
      map.set(seatId, list);
    }
    return map;
  }, [pending, sceneData.students]);

  const unassignedIds = sceneData.students
    .filter((student) => !pending[student.id])
    .map((student) => student.id);

  function studentById(id: string) {
    return sceneData.students.find((student) => student.id === id);
  }

  function handleStudentClick(studentId: string) {
    if (selectedId === studentId) {
      setSelectedId(null);
      return;
    }
    if (!selectedId) {
      setSelectedId(studentId);
      return;
    }
    // hoán đổi chỗ giữa 2 học sinh đã chọn
    setPending((prev) => {
      const next = { ...prev };
      const seatA = prev[selectedId] ?? null;
      const seatB = prev[studentId] ?? null;
      next[selectedId] = seatB;
      next[studentId] = seatA;
      return next;
    });
    setSelectedId(null);
  }

  function handleSeatClick(seatId: string, capacity: number) {
    if (!selectedId) return;
    const occupants = studentsBySeat.get(seatId) ?? [];
    const alreadyHere = pending[selectedId] === seatId;
    if (!alreadyHere && occupants.length >= capacity) {
      toast.error("Bàn này đã đủ chỗ");
      return;
    }
    setPending((prev) => ({ ...prev, [selectedId]: seatId }));
    setSelectedId(null);
  }

  function handleUnassign() {
    if (!selectedId) return;
    setPending((prev) => ({ ...prev, [selectedId]: null }));
    setSelectedId(null);
  }

  function handleSave() {
    const changes = sceneData.students
      .filter((student) => pending[student.id] !== original[student.id])
      .map((student) => ({
        studentId: student.id,
        seatId: pending[student.id] ?? null,
      }));
    if (changes.length === 0) return;

    startSaving(async () => {
      const result = await commitSeatChangesAction(sceneData.classId, changes);
      if (result.status === "error") {
        toast.error(result.message ?? "Lưu sơ đồ chỗ ngồi thất bại");
      } else {
        toast.success("Đã lưu sơ đồ chỗ ngồi");
      }
    });
  }

  function handleCancel() {
    setPending(buildSeatMap(sceneData));
    setSelectedId(null);
  }

  return (
    <div className="flex flex-1 flex-col gap-4 lg:flex-row">
      <div className="bg-accent/20 h-[520px] flex-1 overflow-hidden rounded-xl border">
        <Canvas
          dpr={[1, 1.5]}
          camera={{
            position: [
              width * 0.32,
              Math.max(width, depth) * 0.42,
              depth * 0.06,
            ],
            fov: 50,
          }}
          onPointerMissed={() => setSelectedId(null)}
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
          <CeilingFan position={[0, 2.8, depth / 2]} />
          <FluorescentLight position={[-width / 4, 3, depth / 3]} />
          <FluorescentLight position={[width / 4, 3, (depth * 2) / 3]} />

          {sceneData.seats.map((seat) => {
            const [x, y, z] = seatPosition(
              seat.row,
              seat.column,
              sceneData.columns,
            );
            const occupantIds = studentsBySeat.get(seat.id) ?? [];
            const seatSpan = 0.5 * Math.max(seat.capacity, 1) + 0.3;
            const seatCount = Math.max(seat.capacity, 1);
            return (
              <group
                key={seat.id}
                position={[x, y, z]}
                onClick={(event) => {
                  event.stopPropagation();
                  handleSeatClick(seat.id, seat.capacity);
                }}
              >
                {/* vùng click vô hình phủ cả bàn+ghế — khoảng trống giữa các
                    chân bàn/ghế không có hình khối nào để tia raycast trúng */}
                <mesh position={[0, 0.5, -0.1]}>
                  <boxGeometry args={[seatSpan + 0.2, 1, 1]} />
                  <meshBasicMaterial
                    transparent
                    opacity={0}
                    depthWrite={false}
                  />
                </mesh>
                <StudentDesk capacity={seat.capacity} />
                {occupantIds.map((studentId, index) => {
                  const student = studentById(studentId);
                  if (!student) return null;
                  const preset =
                    findAvatarPreset(student.avatarId) ??
                    listAvatarPresets("STUDENT", student.gender)[0];
                  if (!preset) return null;
                  const offsetX =
                    -seatSpan / 2 +
                    0.25 +
                    (index * (seatSpan - 0.5)) / Math.max(seatCount - 1, 1);
                  return (
                    <group
                      key={studentId}
                      position={[seatCount > 1 ? offsetX : 0, 0, -0.35]}
                    >
                      <PersonFigure
                        preset={preset}
                        name={student.fullName}
                        outfitColor={student.outfitColor}
                        selected={studentId === selectedId}
                        onClick={(event) => {
                          event.stopPropagation();
                          handleStudentClick(studentId);
                        }}
                      />
                    </group>
                  );
                })}
              </group>
            );
          })}

          {unassignedIds.length > 0 && (
            <group position={[0, 0, depth - 0.8]}>
              {unassignedIds.map((studentId, index) => {
                const student = studentById(studentId);
                if (!student) return null;
                const preset =
                  findAvatarPreset(student.avatarId) ??
                  listAvatarPresets("STUDENT", student.gender)[0];
                if (!preset) return null;
                const position = unassignedStudentPosition(
                  index,
                  unassignedIds.length,
                  width,
                );
                return (
                  <group key={studentId} position={position}>
                    <PersonFigure
                      preset={preset}
                      name={student.fullName}
                      outfitColor={student.outfitColor}
                      selected={studentId === selectedId}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleStudentClick(studentId);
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
              // Xem ghi chú tương ứng trong ClassroomExplorer.tsx: giới hạn
              // bán kính hình cầu không đủ để chặn camera xuyên tường của
              // phòng hình hộp chữ nhật — clamp trực tiếp theo hình dạng phòng.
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
      </div>

      <div className="flex w-full shrink-0 flex-col gap-3 lg:w-72">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={handleResetView}
          >
            Đặt lại góc nhìn
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={handleToggleTopDown}
          >
            {topDown ? "Thoát xem từ trên" : "Xem từ trên xuống"}
          </Button>
        </div>
        <div className="text-muted-foreground rounded-xl border border-dashed p-4 text-sm">
          Nhấp 1 học sinh để chọn, rồi nhấp học sinh/bàn khác để chuyển/hoán đổi
          chỗ. Học sinh &quot;chưa có chỗ&quot; đứng ở hàng cuối lớp.
        </div>

        {selectedId && (
          <div className="flex flex-col gap-2 rounded-xl border p-4">
            <p className="text-sm font-medium">
              Đang chọn: {studentById(selectedId)?.fullName}
            </p>
            <Button variant="outline" size="sm" onClick={handleUnassign}>
              Bỏ chỗ ngồi hiện tại
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedId(null)}
            >
              Bỏ chọn
            </Button>
          </div>
        )}

        <div className="mt-auto flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            disabled={!hasChanges || isSaving}
            onClick={handleCancel}
          >
            Hủy
          </Button>
          <Button
            className="flex-1"
            disabled={!hasChanges || isSaving}
            onClick={handleSave}
          >
            {isSaving ? "Đang lưu..." : "Lưu"}
          </Button>
        </div>
      </div>
    </div>
  );
}
