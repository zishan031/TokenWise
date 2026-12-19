
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/src/lib/supabase";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate UUID before querying the database.
    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(id)) {
      return NextResponse.json(
        { error: "Invalid report ID." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("reports")
      .select("id, title, workspace_name, report_data, created_at")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Supabase report retrieval failed:", error.message);

      return NextResponse.json(
        { error: "Could not retrieve report." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Report not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ report: data });
  } catch (error) {
    console.error("Report retrieval failed:", error);

    return NextResponse.json(
      { error: "Server error." },
      { status: 500 }
    );
  }
}
