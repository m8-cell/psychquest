import { useNavigate } from "@tanstack/react-router";

export function HomeButton() {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate({ to: "/" })}
      className="fixed top-4 left-4  z-50 pixel-btn !text-[10px] !py-2 !px-3"
      title="Back to home"
    >
      ← Home
    </button>
  );
}
