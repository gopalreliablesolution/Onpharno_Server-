import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    thumbnailPath: {
      type: String,
      default: '',
    },
    data: {
      type: Buffer,
      select: false,
    },
    thumbData: {
      type: Buffer,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

mediaSchema.index({ filename: 1 });
mediaSchema.index({ thumbnailUrl: 1 });

const Media = mongoose.model('Media', mediaSchema);
export default Media;
