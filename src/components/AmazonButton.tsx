import { ArrowUpRight } from "lucide-react";
import {
  AMAZON_LINK_REL,
  AMAZON_LINK_TARGET,
  withAmazonAssociateTag,
} from "@/lib/amazon.ts";
import { Button } from "@/components/ui/button.tsx";

type AmazonButtonProps = {
  href: string;
  productName: string;
  onTrack?: () => void;
};

export function AmazonButton({ href, productName, onTrack }: AmazonButtonProps) {
  const taggedHref = withAmazonAssociateTag(href);

  return (
    <Button asChild variant="amazon" size="lg" className="w-full rounded-xl">
      <a
        href={taggedHref}
        target={AMAZON_LINK_TARGET}
        rel={AMAZON_LINK_REL}
        aria-label={`View ${productName} on Amazon`}
        onClick={() => onTrack?.()}
      >
        View on Amazon
        <ArrowUpRight aria-hidden="true" />
      </a>
    </Button>
  );
}
