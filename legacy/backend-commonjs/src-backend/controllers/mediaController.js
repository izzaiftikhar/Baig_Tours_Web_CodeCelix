const cloudinary = require('../config/cloudinary');
const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');

exports.uploadMedia = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please select a file to upload', 400));
    }

    const isVideo = req.file.mimetype.startsWith('video');
    const resourceType = isVideo ? 'video' : 'image';

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'baig_tours/media',
        resource_type: resourceType
      },
      (error, result) => {
        if (error) {
          return next(new AppError(`Upload failed: ${error.message}`, 500));
        }

        return ApiResponse.success(res, 201, 'Media uploaded successfully', {
          url: result.secure_url,
          publicId: result.public_id,
          format: result.format,
          resourceType: result.resource_type,
          bytes: result.bytes
        });
      }
    );

    uploadStream.end(req.file.buffer);
  } catch (error) {
    next(error);
  }
};
