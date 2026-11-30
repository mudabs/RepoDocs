"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "toast !bg-indigo-100 dark:!bg-[#1a1228] !text-black dark:!text-[hsl(var(--foreground))] !shadow-sm dark:!shadow-sm !border !border-[hsl(var(--border))] dark:!border-[#2d1d4e] !rounded-md !p-3 !flex !items-center !justify-between !gap-4",
          title: "font-bold text-base m-0",
          description:
            "text-muted-foreground dark:!text-[hsl(var(--muted-foreground))]",
          actionButton:
            "!bg-indigo-200 dark:!bg-[hsl(var(--neo-button))] !border !border-solid !border-[hsl(var(--border))] dark:!border-[#2d1d4e] !py-[14px] !px-6 !text-lg !text-black hover:!bg-indigo-300 dark:hover:!bg-[hsl(var(--neo-button-hover))] !transition-colors !cursor-pointer",
          cancelButton:
            "text-neutral-500 underline hover:text-neutral-700 dark:text-[hsl(var(--muted-foreground))] dark:hover:text-[hsl(var(--foreground))]",
        },
        duration: 5000,
      }}
      {...props}
    />
  );
};

export { Toaster };
