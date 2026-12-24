# Codex Goal Compass

프로젝트 목표를 한 문장으로 저장하고, **새 작업 요청이 그 목표에 맞는지 Codex에서 확인**합니다. 목표가 온보딩 개선이라면 ‘빈 화면에 예시 데이터 표시’는 범위에 들어가고, ‘환불 API 재시도 추가’는 별도 작업인지 확인합니다.

Codex의 내장 `/goal`은 **현재 대화에서 완료할 결과**를 지정합니다. Compass는 **후속 작업 요청의 범위**를 점검합니다. Compass 목표는 프로젝트에 저장되어 새 대화에서도 읽을 수 있습니다.

## 설치

Node.js 22 이상과 스킬을 지원하는 Codex가 필요합니다. 아래 두 방법 중 하나를 사용합니다.

**Codex CLI 플러그인**

```bash
codex plugin marketplace add kbo3551/codex-goal-compass
codex plugin add codex-goal-compass@goal-compass
```

**프로젝트에 스킬 복사**

이 저장소의 [`goal-compass` 스킬 폴더](plugins/codex-goal-compass/skills/goal-compass)를 사용할 프로젝트의 `.agents/skills/goal-compass`에 복사합니다. `SKILL.md`와 `scripts/`를 함께 복사하세요. Codex에서 스킬이 표시되지 않으면 새 대화를 열거나 앱을 다시 시작합니다.

## 사용

작업할 프로젝트를 열고 Codex에 입력합니다.

```text
$goal-compass goal 신규 사용자가 10분 안에 첫 결과를 얻도록 온보딩을 개선한다
$goal-compass check 빈 화면에 예시 데이터를 보여 줘
$goal-compass check 환불 API에 재시도 로직을 추가해 줘
$goal-compass status
```

| 판정 | 의미 |
| --- | --- |
| `PASS` | 목표에 기여하거나 목표 완료에 필요한 작업입니다. |
| `CLARIFY` | 요청과 목표의 관계를 판단하려면 정보가 더 필요합니다. |
| `DRIFT` | 요청이 범위를 넓히거나 목표와 충돌합니다. |

수동 `check`는 판정과 이유를 표시합니다. **요청마다 자동으로 확인**하려면 [훅 설정 가이드](docs/hooks.md)를 따르세요. 자동 확인을 활성화하면 Codex가 새 작업을 판단하고, 범위가 벗어나면 작업을 시작하기 전에 확인합니다.

## 저장 위치와 데이터

- 목표와 수정 시각은 Git 최상위 폴더의 `.goal-compass/goal.json`에 저장됩니다. Git 워크트리는 각 작업 트리의 목표를 사용합니다. Git이 없는 폴더에서는 실행한 폴더에 저장합니다.
- 목표를 Git으로 공유하지 않으려면 해당 프로젝트의 `.gitignore`에 `.goal-compass/`를 추가하세요.
- 현재 Codex 모델이 판정합니다. Compass 스크립트에는 외부 판정 API 호출이 없습니다. 수동 확인에 입력한 작업과 자동 훅이 첨부한 목표는 Codex 대화의 모델 입력으로 처리됩니다.
- 판정은 틀릴 수 있습니다. 파일 권한과 도구 실행 승인은 Codex 설정을 따릅니다.

## CLI와 개발

저장소 최상위에서 실행합니다. `--project`에는 목표를 저장하거나 읽을 프로젝트 경로를 지정합니다.

```bash
node plugins/codex-goal-compass/skills/goal-compass/scripts/compass.mjs --project /path/to/project status --json
node --test
```

CLI의 `prepare-check`는 판정 입력을 준비합니다. Codex에서 `$goal-compass check`를 실행하면 모델의 판정을 받을 수 있습니다.

[Agent Goal Compass](https://github.com/azdream/agent-goal-compass)에서 아이디어를 얻어 Codex의 스킬과 훅으로 구현했습니다. [MIT 라이선스](LICENSE)로 배포합니다.
