import React from "react";
import type { TaskItem } from "../../api/plans";
import { formatDueTimeWib } from "../../lib/wib";
import { PixelIcon } from "../pixel/PixelIcon";
import { StatusChip } from "../pixel/StatusChip";

interface TaskCardRowProps {
  task: TaskItem;
  onClick?: () => void;
  showReminderBadges?: boolean;
  includeDayInDue?: boolean;
  rightSlot?: React.ReactNode;
  selected?: boolean;
}

/** Pure white 2px Navy bordered task row matching Figma Task Card. */
export const TaskCardRow: React.FC<TaskCardRowProps> = ({
  task,
  onClick,
  showReminderBadges = false,
  includeDayInDue = true,
  rightSlot,
  selected = false,
}) => {
  const Container = onClick ? "button" : "div";

  return (
    <Container
      {...(onClick
        ? {
            type: "button" as const,
            onClick,
          }
        : {})}
      className={`flex w-full flex-col gap-2 border-2 border-[var(--color-navy)] p-3 text-left transition-colors sm:p-3.5 ${
        selected ? "bg-[var(--color-canvas)]" : "bg-white"
      } ${onClick ? "cursor-pointer hover:bg-[var(--color-canvas)]" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-bold text-[var(--color-navy-muted)]">
          {task.subtest_name}
        </span>
        <span className="shrink-0 border-2 border-[var(--color-navy)] bg-white px-2 py-0.5 font-mono-num text-[11px] font-bold text-[var(--color-navy)]">
          Bobot {task.weight}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <span className="text-[15px] font-bold leading-snug text-[var(--color-navy)]">
          {task.title}
        </span>
        {onClick && (
          <PixelIcon
            name="chevronRight"
            size={16}
            className="mt-0.5 shrink-0 text-[var(--color-navy-muted)]"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusChip status={task.status} />
          {showReminderBadges && task.is_overdue && (
            <StatusChip status="overdue" />
          )}
          {showReminderBadges && !task.is_overdue && task.is_due_soon && (
            <StatusChip status="due_soon" />
          )}
        </div>
        <span className="font-mono-num text-[11.5px] text-[var(--color-navy-muted)]">
          {formatDueTimeWib(task.due_date_wib, includeDayInDue)}
        </span>
      </div>

      {rightSlot && (
        <div
          className="mt-1 flex flex-wrap gap-2 border-t-2 border-[var(--color-bevel)] pt-2"
          onClick={(e) => e.stopPropagation()}
        >
          {rightSlot}
        </div>
      )}
    </Container>
  );
};
