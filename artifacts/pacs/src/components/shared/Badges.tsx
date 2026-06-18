import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: string }) {
  let colorClass = "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  let label = status.replace("_", " ");

  switch (status.toLowerCase()) {
    case "pending":
    case "draft":
      colorClass = "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      break;
    case "in_progress":
    case "preliminary":
      colorClass = "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      break;
    case "completed":
    case "final":
    case "amended":
      colorClass = "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      break;
    case "cancelled":
      colorClass = "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400";
      break;
  }

  return (
    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${colorClass}`}>
      {label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  let colorClass = "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";

  switch (priority.toLowerCase()) {
    case "stat":
    case "emergency":
      colorClass = "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800";
      break;
    case "urgent":
      colorClass = "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-800";
      break;
    case "routine":
      colorClass = "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 border border-blue-100 dark:border-blue-800/50";
      break;
  }

  return (
    <span className={`px-2.5 py-0.5 inline-flex text-[11px] leading-4 font-bold rounded capitalize uppercase tracking-wider ${colorClass}`}>
      {priority}
    </span>
  );
}
