const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');

const REGION = process.env.AWS_REGION;
const BUCKET = process.env.S3_BUCKET_NAME;

const s3 = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

function buildPublicUrl(key) {
  const regionPart = REGION ? `.s3.${REGION}.amazonaws.com` : '.s3.amazonaws.com';
  return `https://${BUCKET}${regionPart}/${key}`;
}

async function uploadBuffer({ buffer, key, contentType }) {
  if (!BUCKET) throw new Error('S3_BUCKET_NAME no está definido');
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType || 'application/octet-stream',
  });
  await s3.send(command);
  return { key, url: buildPublicUrl(key) };
}

async function deleteObject(key) {
  if (!BUCKET) throw new Error('S3_BUCKET_NAME no está definido');
  const command = new DeleteObjectCommand({ Bucket: BUCKET, Key: key });
  await s3.send(command);
}

module.exports = { uploadBuffer, deleteObject };

