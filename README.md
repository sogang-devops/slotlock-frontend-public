# SlotLock 프론트엔드

## DEV 배포 확인

`develop`에 변경이 반영되면 Jenkins의 `SlotLock FE deploy`가 5분 주기로 변경을 확인해 빌드와 배포를 시작합니다.

자동 실행은 Jenkins의 Git Polling Log에서 새 커밋 감지 여부를, 빌드 상세에서 `Started by an SCM change`와 최종 결과를 확인합니다. 배포 알림은 Discord의 `#프론트엔드-알림` 채널에서 확인합니다.
