
interface Env {
  GALLERY: R2Bucket;
}

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);

    // Only allow the random image endpoint
    if (url.pathname !== "/random-image") {
      return new Response("Not Found", {
        status: 404,
      });
    }

    // Only accept GET requests
    if (request.method !== "GET") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: {
          Allow: "GET",
        },
      });
    }

    try {
      // Get image files from the R2 bucket
      const listing = await env.GALLERY.list({
        prefix: "images/",
        limit: 1000,
      });

      // Filter supported image formats
      const images = listing.objects.filter((object) => {
        const key = object.key.toLowerCase();

        return Object.keys(MIME_TYPES).some((extension) =>
          key.endsWith(extension)
        );
      });

      // Check whether images exist
      if (images.length === 0) {
        return new Response("No images found", {
          status: 404,
        });
      }

      // Choose a random image
      const randomIndex = Math.floor(
        Math.random() * images.length
      );

      const selectedImage = images[randomIndex];

      // Retrieve the selected image from R2
      const image = await env.GALLERY.get(selectedImage.key);

      if (!image) {
        return new Response("Image not found", {
          status: 404,
        });
      }

      // Identify image content type
      const extension = selectedImage.key
        .toLowerCase()
        .slice(selectedImage.key.lastIndexOf("."));

      const headers = new Headers();

      image.writeHttpMetadata(headers);

      headers.set(
        "Content-Type",
        MIME_TYPES[extension] ?? "application/octet-stream"
      );

      // Prevent browser and CDN caching
      headers.set(
        "Cache-Control",
        "no-store, no-cache, must-revalidate, max-age=0"
      );

      headers.set("CDN-Cache-Control", "no-store");

      return new Response(image.body, {
        headers,
      });

    } catch (error) {
      console.error("Random image error:", error);

      return new Response("Internal Server Error", {
        status: 500,
      });
    }
  },
} satisfies ExportedHandler<Env>;
