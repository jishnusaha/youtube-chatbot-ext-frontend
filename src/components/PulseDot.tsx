export default function PulseDots({
  bgColor = "bg-white",
}: {
  bgColor?: string;
}) {
  return (
    <span className="inline-flex items-center gap-1 pl-1">
      <span
        className={`h-2 w-2 animate-[typingPulse_1s_ease-in-out_infinite] rounded-full ${bgColor}`}
      ></span>
      <span
        className={`h-2 w-2 animate-[typingPulse_1s_ease-in-out_infinite_0.2s] rounded-full ${bgColor}`}
      ></span>
      <span
        className={`h-2 w-2 animate-[typingPulse_1s_ease-in-out_infinite_0.4s] rounded-full ${bgColor}`}
      ></span>

      {/* Custom keyframes */}
      <style>
        {`
          @keyframes typingPulse {
            0% { opacity: 0.2; transform: scale(0.6); }
            50% { opacity: 1; transform: scale(1.4); }
            100% { opacity: 0.2; transform: scale(0.6); }
          }
        `}
      </style>
    </span>
  );
}
