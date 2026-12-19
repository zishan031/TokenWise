
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/src/lib/supabase";



export async function POST(request: NextRequest) {
  try {
    const contentLength = Number(request.headers.get("content-length") ?? 0);

    if (contentLength > 100_000) {
      return NextResponse.json(
        { error: "Report data is too large." },
        { status: 413 }
      );
    }

    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const { title, workspaceName, reportData } = data;

    if (
      typeof title !== "string" ||
      title.trim().length === 0 ||
      title.length > 150
    ) {
      return NextResponse.json(
        { error: "A valid report title is required." },
        { status: 400 }
      );
    }

    if (
      typeof workspaceName !== "string" ||
      workspaceName.trim().length === 0 ||
      workspaceName.length > 100
    ) {
      return NextResponse.json(
        { error: "A valid workspace name is required." },
        { status: 400 }
      );
    }

    if (
      !reportData ||
      typeof reportData !== "object" ||
      Array.isArray(reportData)
    ) {
      return NextResponse.json(
        { error: "Valid report data is required." },
        { status: 400 }
      );
    }

    if (JSON.stringify(reportData).length > 90_000) {
      return NextResponse.json(
        { error: "Report data is too large." },
        { status: 413 }
      );
    }

    const { data: savedReport, error } = await supabase
      .from("reports")
      .insert({
        title: title.trim(),
        workspace_name: workspaceName.trim(),
        report_data: reportData,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Supabase report insert failed:", error.message);

      return NextResponse.json(
        { error: "Could not save the report." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { id: savedReport.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Report creation failed:", error);

    return NextResponse.json(
      { error: "Invalid request or server error." },
      { status: 400 }
    );
  }
}
