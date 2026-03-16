// load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50,        // 가상 사용자 50명
  duration: '60s', // 60초 동안
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% 요청이 500ms 이내
  },
};

export default function () {
  const res = http.get('https://strategia-mok.store');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}