import { proxyToBackend, toArray } from "@/lib/backendProxy";

export async function GET() {
    return proxyToBackend({
        path: "/api/payments/unmatched",
        errorMessage: "Không thể lấy danh sách khoản cần đối soát",
        transform: toArray,
    });
}
