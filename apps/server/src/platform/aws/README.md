# platform/aws

SQS and S3 are the only services behind an interface, because each has two adapters:
AWS in production and in-memory in tests.

Planned contents (added with the imports module, when the queue message and file
flows are designed):

- the queue interface (SQS FIFO, one message group per index), its AWS adapter and in-memory adapter
- the file storage interface (presigned upload, chunked read), its AWS adapter and in-memory adapter
