import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="public-body">
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
    </div>
  );
}
