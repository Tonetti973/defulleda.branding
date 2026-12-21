export default function handler(req, res) {
  const sumupEnabled = Boolean(
    process.env.SUMUP_API_KEY && process.env.SUMUP_API_KEY.trim().length > 10
  );

  res.status(200).json({
    status: 'ok',
    sumupEnabled,
    databaseConfigured: Boolean(process.env.DATABASE_URL)
  });
}
