
export default function Home() {
  return (
    <main className="min-h-screen w-full bg-white flex items-center justify-center">
      <img
        src="https://random-image-worker.meme-00c.workers.dev/random-image"
        alt="Random gallery image"
        fetchPriority="high"
        decoding="async"
        className="block w-full h-auto max-h-screen object-contain"
      />
    </main>
  );
}
