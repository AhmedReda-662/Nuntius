import imageKit, { toFile } from "@imagekit/nodejs";

const imagekit = new imageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY });

function hasImagekitConfig() {
  return Boolean(process.env.IMAGEKIT_PRIVATE_KEY);
}

// this helper function help to unique the file name for each upload.
function createFileName(originalName = "upload") {
  const safeName = originalName.replace(/[^a-zA-Z0-9]/g, "_");
  return `chat-${Date.now()}-${safeName}`;
}

async function uploadChatMedia(file) {
  const fileName = createFileName(file.originalName);
  const result = await imagekit.files.upload({
    file: await toFile(file.buffer, fileName, { type: file.mimetype }),
    fileName,
    folder: "/chat",
  });

  return result.url;
}

export { uploadChatMedia, hasImagekitConfig };
