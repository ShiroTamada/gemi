import Scene from "@/app/components/ThreeScene/Scene";
import Loader from "@/app/components/Loader";

export default function Home() {
  return (
    <main className="w-full h-screen bg-black">
      <Loader />
      <Scene />
    </main>
  );
}
