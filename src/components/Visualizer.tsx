"use client";

interface Props {
  dataArray: Uint8Array | null;
}

export default function Visualizer({
  dataArray,
}: Props) {
  return (
    <div className="fixed bottom-0 left-0 w-full h-32 flex items-end justify-center gap-[2px] px-4 z-20">

      {dataArray &&
        Array.from(dataArray)
          .slice(0, 64)
          .map((value, i) => (
            <div
              key={i}
              className="w-1 bg-purple-400 rounded-full transition-all duration-75"
              style={{
                height: `${Math.max(8, value * 0.2)}px`,
              }}
            />
          ))}
    </div>
  );
}