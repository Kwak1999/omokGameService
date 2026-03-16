import { useEffect } from 'react';

const AdSidebar = () => {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.warn('AdSense 로드 실패:', e);
    }
  }, []);

  return (
    <aside
      className="hidden md:flex flex-col items-center justify-start pt-20 pb-4 px-2 w-[160px] shrink-0 sticky top-16 self-start"
      aria-label="광고"
    >
      <div className="bg-neutral-100 dark:bg-neutral-800/50 rounded-xl p-2 min-h-[600px] flex items-center justify-center border border-neutral-200/40 dark:border-neutral-700/40">
        <ins
          className="adsbygoogle"
          style={{ display: 'inline-block', width: '160px', height: '600px' }}
          data-ad-client="ca-pub-5064225792987278"
          data-ad-slot="YOUR_AD_SLOT_ID"
        />
      </div>
    </aside>
  );
};

export default AdSidebar;
