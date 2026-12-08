import pool from "../config/db.ts";

export async function GET() {
  try {
    const result = await pool.query(
      "SELECT current_database(), NOW()"
    );

    return Response.json({
      success: true,
      message: "PostgreSQL connected successfully!",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 500 }
    );
  }
}