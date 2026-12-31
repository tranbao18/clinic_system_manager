import { NextRequest } from "next/server";
import { proxyWithJsonBody } from "@/lib/backendProxy";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return proxyWithJsonBody(req, {
        path: `/api/payments/unmatched/${encodeURIComponent(id)}`,
        method: "PUT",
        errorMessage: "Không thể xử lý khoản cần đối soát",
    });
}
