import { useEffect } from 'react';

/**
 * 좌측 세로 광고 사이드바 (Google AdSense)
 * - 데스크톱(md 이상): 좌측에 160x600 스카이스크래퍼 광고 표시
 * - 모바일: 화면이 좁아 광고 숨김
 *
 * ⚠️ AdSense 대시보드에서 광고 단위 생성 후 data-ad-slot 값을 실제 슬롯 ID로 교체하세요.
 */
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
      className="hidden md:flex flex-col items-center justify-start pt-24 pb-4 px-2 w-[160px] shrink-0 sticky top-20 self-start"
      aria-label="광고"
    >
      <div className="bg-zinc-100 dark:bg-neutral-800 rounded-lg p-2 min-h-[600px] flex items-center justify-center">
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
