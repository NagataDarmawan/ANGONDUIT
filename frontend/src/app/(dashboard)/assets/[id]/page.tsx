import { Suspense } from "react";
import { AssetDetailClient } from "@/components/assets/AssetDetailClient";

interface AssetDetailPageProps {
	params: Promise<{ id: string }>;
}

export default function AssetDetailPage({ params }: AssetDetailPageProps) {
	return (
		<Suspense
			fallback={
				<div className="mx-auto max-w-6xl rounded-2xl border border-border-subtle bg-bg-surface p-10 text-center text-xs text-text-muted">
					Memuat rincian aset...
				</div>
			}
		>
			<AssetDetailClient params={params} />
		</Suspense>
	);
}
