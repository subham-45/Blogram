import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Generate a pre-signed PUT URL for direct client-to-S3 upload (5 min TTL)
export async function generatePresignedUploadUrl(fileName, fileType) {
  const sanitizedFileName = (fileName || "media").replace(/[^a-zA-Z0-9.-]/g, "_");
  const uniqueId = crypto.randomUUID();
  const key = `posts/${Date.now()}-${uniqueId}-${sanitizedFileName}`;

  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    ContentType: fileType || "application/octet-stream",
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });

  return {
    uploadUrl,
    key,
  };
}

// Generate a pre-signed GET URL for viewing S3 objects (1 hour TTL)
export async function getPresignedViewUrl(key) {
  if (!key) return null;

  if (key.startsWith("http://") || key.startsWith("https://") || key.startsWith("/uploads/")) {
    return key;
  }

  try {
    const command = new GetObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });

    return await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  } catch (err) {
    console.error(`Error generating pre-signed GET URL for key "${key}":`, err);
    return null;
  }
}

// Delete an object from S3
export async function deleteS3Object(key) {
  if (!key || key.startsWith("/uploads/") || key.startsWith("http")) return;

  try {
    const command = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });
    await s3Client.send(command);
  } catch (err) {
    console.error(`Failed to delete S3 object "${key}":`, err);
  }
}

// Attach pre-signed view URLs to post image fields
export async function attachPresignedUrls(posts) {
  if (!posts) return posts;

  const isArray = Array.isArray(posts);
  const postList = isArray ? posts : [posts];

  const formattedList = await Promise.all(
    postList.map(async (p) => {
      const postObj = p.toObject ? p.toObject() : { ...p };
      if (postObj.image && !postObj.image.startsWith("/uploads/") && !postObj.image.startsWith("http")) {
        postObj.imageKey = postObj.image;
        postObj.image = await getPresignedViewUrl(postObj.image);
      }
      return postObj;
    })
  );

  return isArray ? formattedList : formattedList[0];
}

export { s3Client };
