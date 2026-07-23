import Image from 'next/image';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Image
      src="/infnova.jpg"
      alt="INFNOVA Technologies"
      width={120}
      height={40}
      priority
      loading="eager"
      className={className}
    />
  );
}
