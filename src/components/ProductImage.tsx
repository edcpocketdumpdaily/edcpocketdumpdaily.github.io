import { useState } from "react";

type ProductImageProps = {
  imageUrl: string;
  name: string;
};

export function ProductImage({ imageUrl, name }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const showPhoto = imageUrl !== "" && !failed;

  if (!showPhoto) {
    return <FallbackTile name={name} />;
  }

  return (
    <img
      src={imageUrl}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      className="h-full w-full object-contain"
      onError={() => setFailed(true)}
    />
  );
}

function FallbackTile({ name }: { name: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#e7e2d8] px-5 text-center">
      <p className="text-sm leading-snug font-medium text-balance text-[#3a342c]">
        {name}
      </p>
    </div>
  );
}
