# Codex Goal Compass

Codex에서 작업 요청이 프로젝트 목표에 맞는지 확인하기 위한 도구입니다. 프로젝트 목표는 `.goal-compass/goal.json`에 저장합니다.

Node.js 22 이상에서 아래 명령을 실행할 수 있습니다.

```bash
node skills/goal-compass/scripts/compass.mjs goal "신규 사용자가 10분 안에 첫 결과를 얻도록 온보딩을 개선한다"
node skills/goal-compass/scripts/compass.mjs status
```

[Agent Goal Compass](https://github.com/azdream/agent-goal-compass)에서 아이디어를 얻어 Codex용으로 구현했습니다. [MIT 라이선스](LICENSE)로 배포합니다.
