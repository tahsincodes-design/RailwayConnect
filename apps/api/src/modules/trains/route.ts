import pool from "../../config/db.ts";
import type { Train } from "./train.model.ts";

export const getAllTrains = async (): Promise<Train[]> => {
    const result = await pool.query<Train>(
        "SELECT * FROM trains"
    );
    return result.rows;
};

    export async function GET() {
        try {
            const result = await pool.query<Train[]>(
                "SELECT * FROM trains"
            );

            return Response.json({
                success: true,
                message: "Trains fetched successfully!",
                data: result.rows,
            });
        } catch (error) {
            console.error(error);
            return Response.json({
                success: false,
                message: "Failed to fetch trains.",
            },
                { status: 500 }
            );
        }
    }

