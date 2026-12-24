# Codex 자동 범위 확인

훅이 연결된 프로젝트에서 새 작업을 요청하면 Codex가 저장된 목표를 기준으로 범위를 확인합니다.

## 설정

1. 이 저장소를 로컬에 클론합니다. 프로젝트의 `.agents/skills/goal-compass`에 이미 스킬을 복사했다면 그 경로의 스크립트를 사용할 수 있습니다.
2. 사용할 프로젝트의 `.codex/hooks.json`에 아래 핸들러를 추가합니다. 기존 설정이 있으면 `UserPromptSubmit` 배열에 항목을 추가합니다.
3. `command`의 경로를 로컬 `hook.mjs`의 절대 경로로 바꿉니다. Windows에서는 `C:/.../hook.mjs` 형식도 사용할 수 있습니다. Codex 실행 환경의 PATH에 `node`가 필요합니다.

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node \"/absolute/path/to/codex-goal-compass/plugins/codex-goal-compass/skills/goal-compass/scripts/hook.mjs\"",
            "timeout": 5,
            "statusMessage": "Loading the project goal"
          }
        ]
      }
    ]
  }
}
```

4. 신뢰하는 프로젝트를 Codex에서 엽니다. CLI의 `/hooks`에서 방금 추가한 핸들러를 검토하고 신뢰를 설정합니다. [Codex 공식 훅 문서](https://learn.chatgpt.com/docs/hooks)
5. `$goal-compass goal 온보딩을 개선한다`로 목표를 등록합니다. 새 요청에 ‘환불 API에 재시도 추가’처럼 관련 없는 작업을 입력해 Codex가 범위를 확인하는지 봅니다.

## 동작과 해제

- 훅은 목표와 판정 지침을 현재 Codex에 전달합니다. 요청 원문을 별도로 저장하지 않습니다.
- 목표가 없거나 입력이 슬래시 명령 또는 `$goal-compass`로 시작하면 훅은 응답을 생략합니다. 상태를 읽기 어려우면 경고를 보내고 Codex는 응답을 이어갑니다.
- 훅을 끄려면 `/hooks`에서 해당 핸들러를 비활성화하거나 `.codex/hooks.json`에서 추가한 항목을 제거합니다.
- Git 프로젝트의 하위 폴더는 해당 작업 트리의 목표를 공유합니다. 훅 명령에 절대 경로를 쓰면 작업 디렉터리가 달라도 스크립트를 찾을 수 있습니다.
