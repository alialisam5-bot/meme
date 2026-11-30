
export default function Home() {
  return (
    <main className="min-h-screen min-h-[100dvh] w-full bg-white flex items-center justify-center overflow-hidden p-2">
      <img
        src="https://random-image-worker.meme-00c.workers.dev/random-image"
        alt="Random gallery image"
        fetchPriority="high"
        decoding="async"
        className="block max-w-full max-h-[calc(100dvh-16px)] w-auto h-auto object-contain"
      />
    </main>
  );
}
