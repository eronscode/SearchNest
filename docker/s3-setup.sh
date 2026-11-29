#!/bin/sh
set -eu

until aws s3api head-bucket --bucket "$BUCKET" 2>/dev/null || aws s3api create-bucket --bucket "$BUCKET" >/dev/null 2>&1; do
  echo "Waiting for the S3 store..."
  sleep 1
done

aws s3api put-bucket-cors --bucket "$BUCKET" --cors-configuration "{
  \"CORSRules\": [{
    \"AllowedOrigins\": [\"$DASHBOARD_URL\"],
    \"AllowedMethods\": [\"PUT\", \"GET\"],
    \"AllowedHeaders\": [\"*\"],
    \"ExposeHeaders\": [\"ETag\"],
    \"MaxAgeSeconds\": 3000
  }]
}"

aws s3api put-bucket-lifecycle-configuration --bucket "$BUCKET" --lifecycle-configuration "{
  \"Rules\": [
    {\"ID\": \"uploads\", \"Filter\": {\"Prefix\": \"uploads/\"}, \"Status\": \"Enabled\", \"Expiration\": {\"Days\": $UPLOAD_RETENTION_DAYS}},
    {\"ID\": \"rejected\", \"Filter\": {\"Prefix\": \"rejected/\"}, \"Status\": \"Enabled\", \"Expiration\": {\"Days\": $REJECTED_FILE_RETENTION_DAYS}},
    {\"ID\": \"unfinished-uploads\", \"Filter\": {\"Prefix\": \"\"}, \"Status\": \"Enabled\", \"AbortIncompleteMultipartUpload\": {\"DaysAfterInitiation\": 1}}
  ]
}"

echo "Bucket $BUCKET is ready: uploads kept $UPLOAD_RETENTION_DAYS days, rejected rows $REJECTED_FILE_RETENTION_DAYS days"
