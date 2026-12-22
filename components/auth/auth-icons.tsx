import { Sparkles, ArrowLeft } from "lucide-react";

export function SparklesIcon() {
  return (
    <Sparkles className="h-3.5 w-3.5 text-[#C9A46A] transition-transform duration-300 group-hover:scale-110" />
  );
}

export function ArrowLeftIcon() {
  return <ArrowLeft size={18} />;
}