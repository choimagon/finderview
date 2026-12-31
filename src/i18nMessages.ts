export type Locale = "ko" | "en" | "zh-CN" | "zh-TW";

export const locales: Locale[] = ["ko", "en", "zh-CN", "zh-TW"];

const ko: Record<string, string> = {
  "toolbar.selectWorkspace": "워크스페이스 선택",
  "toolbar.externalDropTitle":
    "외부 파일은 Shift를 누른 채 원하는 폴더 위에 놓으면 복사됩니다.",
  "toolbar.externalFiles": "외부 파일은 ",
  "toolbar.drag": "드래그",
  "toolbar.refreshTitle": "새로고침 (Ctrl/Cmd+R)",
  "toolbar.refresh": "새로고침",
  "toolbar.dotFiles": "점(.) 파일",
  "toolbar.sort": "정렬",
  "toolbar.sortFoldersFirst": "폴더 우선 · 이름순",
  "toolbar.sortName": "이름순",
  "toolbar.sortModified": "최근 수정순",
  "toolbar.workspace": "워크스페이스",
  "toolbar.columnsAria": "열 탐색기",
  "toolbar.hintSelectFolder": "폴더를 선택해 탐색하세요",
  "toolbar.keyHint":
    "드래그로 이동 · ⌘/Ctrl·Shift 다중 선택 · Delete 휴지통",
  "toolbar.fileActions": "파일 작업",
  "toolbar.openInVSCode": "VS Code에서 열기",
  "toolbar.openExternal": "외부 앱으로 열기",
  "toolbar.revealInOS": "Finder / 파일 탐색기에서 열기",
  "toolbar.copyPath": "경로 복사",
  "toolbar.addFiles": "파일 추가…",
  "toolbar.move": "이동…",
  "toolbar.rename": "이름 변경…",
  "toolbar.deleteTitle": "확인 후 휴지통으로 이동",
  "toolbar.delete": "삭제…",
  "status.working": "파일 작업 중…",
  "status.loading": "불러오는 중…",
  "status.columnCount": "{count}개 열",
  "status.noWorkspace": "탐색할 워크스페이스가 없습니다",
  "status.openWorkspacePrompt":
    "VS Code에서 폴더 또는 워크스페이스를 열어 주세요.",
  "status.emptyFolder": "빈 폴더입니다",
  "status.folderTooltip":
    "{name} · 클릭: 펼치기/접기 · 외부 파일: Shift를 누른 채 여기에 놓기",
  "status.noExtension": "확장자 없음",
  "status.keyHintMetadata":
    "↑ ↓ 선택 · → 열기 · ← 이전 열 · Enter 파일 열기",
  "status.selectedCount": "{count}개 선택",
  "status.addingFilesPrefix": "파일 추가",
  "status.operationTimeout":
    "파일 작업 응답이 지연되고 있습니다. 작업 결과를 확인한 뒤 새로고침하세요.",
  "status.operationFailed": "파일 작업에 실패했습니다.",
  "status.dropMoveTo": "{target}에 이동",
  "status.dropCopyTo": "{target}에 복사",
  "status.currentFolder": "현재 폴더",
  "status.selectFileOrFolder": "파일 또는 폴더를 선택하세요.",
  "status.openFolderFirst": "먼저 파일을 넣을 폴더를 여세요.",
  "status.invalidDragPath": "드래그한 경로가 올바르지 않습니다.",
  "status.dropUnsupported":
    "이 항목을 가져올 수 없습니다. Shift를 누른 채 놓거나 우클릭 → 파일 추가를 사용하세요.",
  "status.tooManyItems": "한 번에 추가할 수 있는 항목 수는 10,000개입니다.",
  "status.tooLarge": "한 번에 추가할 수 있는 파일 총 크기는 1GB입니다.",
  "error.invalidRoot": "유효한 루트를 선택하세요.",
  "error.revealLocalOnly":
    "Finder / 파일 탐색기에서 열기는 로컬 파일만 지원합니다.",
  "error.invalidTarget": "대상 폴더가 올바르지 않습니다.",
  "error.selectMoveItems": "이동할 항목을 선택하세요.",
  "error.moveDialogTitle": "선택한 항목을 이동할 워크스페이스 폴더",
  "error.moveDialogOpenLabel": "여기로 이동",
  "error.selectOneRename": "이름을 바꿀 항목 한 개를 선택하세요.",
  "error.selectTargetFolder": "파일을 넣을 폴더를 선택하세요.",
  "error.invalidTransfer": "파일 전송 정보가 올바르지 않습니다.",
  "error.unsupportedOperation": "지원하지 않는 파일 작업입니다.",
  "error.currentPathNotFound": "현재 파일의 경로를 찾을 수 없습니다.",
  "error.relativeSegment": "상대 경로 세그먼트는 허용하지 않습니다.",
  "error.queryUnsupported":
    "쿼리 또는 fragment가 있는 경로는 지원하지 않습니다.",
  "error.outsideWorkspace": "워크스페이스 외부 경로에는 접근할 수 없습니다.",
  "error.symlinkOutside": "워크스페이스 외부를 가리키는 심볼릭 링크입니다.",
  "error.remoteSymlink":
    "원격 심볼릭 링크는 안전한 경계 검증을 지원하지 않습니다.",
  "error.externalLocalOnly":
    "외부 앱 실행은 로컬 파일 워크스페이스에서 지원합니다.",
  "error.externalNeedsTrust":
    "외부 앱 실행에는 신뢰할 수 있는 워크스페이스가 필요합니다.",
  "error.externalUnsupportedPlatform":
    "현재 플랫폼에서 외부 앱 실행을 지원하지 않습니다.",
  "error.openInVSCodeFailed":
    "VS Code에서 열 수 없습니다. 설치된 뷰어를 확인하거나 외부 앱으로 여세요.",
  "error.trustedRequired":
    "파일 변경에는 신뢰할 수 있는 워크스페이스가 필요합니다.",
  "error.selectDestinationFolder": "대상 폴더를 선택하세요.",
  "error.rootNotMovable":
    "워크스페이스 루트는 이동하거나 삭제할 수 없습니다.",
  "error.duplicateDestinationName":
    "같은 작업에서 대상 이름을 중복 사용할 수 없습니다. 다른 이름을 선택하세요.",
  "error.invalidName": "유효하지 않은 파일/폴더 이름입니다.",
  "error.conflictUnresolved": "이름 충돌을 해결하지 못했습니다.",
  "error.cannotOverwriteSelf":
    "자기 자신 또는 원본을 포함하는 상위 폴더를 덮어쓸 수 없습니다.",
  "error.cannotMoveIntoChild":
    "폴더를 자기 하위 폴더로 옮기거나 복사할 수 없습니다.",
  "error.cannotMoveIntoItself":
    "폴더를 자기 자신 또는 하위 폴더로 옮길 수 없습니다.",
  "error.stoppedAfter": "{completed}개 완료 후 중단했습니다. {error}",
  "error.moveRenameFailed":
    "VS Code가 파일 이동/이름 변경을 완료하지 못했습니다.",
  "error.destinationChanged":
    "덮어쓰기 확인 후 대상이 변경되었습니다. 다시 시도하세요.",
  "error.invalidPath": "유효하지 않은 파일 경로입니다.",
  "error.finishUploadFirst": "진행 중인 파일 추가를 먼저 완료하세요.",
  "error.uploadExpired": "파일 추가 세션이 만료되었습니다.",
  "error.invalidFileData": "파일 데이터가 올바르지 않습니다.",
  "error.invalidTransferOrder": "파일 전송 순서가 올바르지 않습니다.",
  "error.rootNotRenamable": "워크스페이스 루트는 변경할 수 없습니다.",
  "error.nameExistsNotOverwritten":
    "같은 이름이 이미 있습니다: {name}. 덮어쓰지 않았습니다.",
  "error.stoppedAfterTrash":
    "{completed}개 항목을 휴지통으로 이동한 뒤 중단했습니다. 영구 삭제는 하지 않습니다. {error}",
  "dialog.overwrite": "덮어쓰기",
  "dialog.overwriteDescription": "기존 항목을 휴지통에 보관한 뒤 교체",
  "dialog.saveAs": "다른 이름으로 저장",
  "dialog.saveAsDescription": "기존 항목 유지",
  "dialog.skip": "건너뛰기",
  "dialog.skipDescription": "이 항목만 처리하지 않음",
  "dialog.cancel": "취소",
  "dialog.cancelDescription": "이번 작업 중단",
  "dialog.conflictTitle": "같은 이름이 이미 있습니다: {name}",
  "dialog.conflictPlaceholder": "처리 방법을 선택하세요",
  "dialog.renameTitle": "이름 변경",
  "dialog.renamePrompt": "파일 또는 폴더의 새 이름",
  "dialog.invalidNameHint":
    "폴더 경로가 아닌 파일/폴더 이름만 입력하세요.",
  "dialog.moveToTrash": "휴지통으로 이동",
  "dialog.pickFilesTitle": "FinderView에 복사할 파일 선택",
  "dialog.pickFilesOpenLabel": "파일 추가",
  "dialog.trashConfirm":
    "{count}개 항목을 휴지통으로 이동할까요? 폴더를 선택하면 하위 항목도 함께 이동합니다.\n\n{names}{more}",
};

const en: Record<string, string> = {
  "toolbar.selectWorkspace": "Select workspace",
  "toolbar.externalDropTitle":
    "Hold Shift and drop external files onto a folder to copy them.",
  "toolbar.externalFiles": "External files: ",
  "toolbar.drag": "drag",
  "toolbar.refreshTitle": "Refresh (Ctrl/Cmd+R)",
  "toolbar.refresh": "Refresh",
  "toolbar.dotFiles": "Dot (.) files",
  "toolbar.sort": "Sort",
  "toolbar.sortFoldersFirst": "Folders first · Name",
  "toolbar.sortName": "Name",
  "toolbar.sortModified": "Recently modified",
  "toolbar.workspace": "Workspace",
  "toolbar.columnsAria": "Column explorer",
  "toolbar.hintSelectFolder": "Select a folder to browse",
  "toolbar.keyHint":
    "Drag to move · ⌘/Ctrl·Shift multi-select · Delete to Trash",
  "toolbar.fileActions": "File actions",
  "toolbar.openInVSCode": "Open in VS Code",
  "toolbar.openExternal": "Open with external app",
  "toolbar.revealInOS": "Reveal in Finder / File Explorer",
  "toolbar.copyPath": "Copy path",
  "toolbar.addFiles": "Add files…",
  "toolbar.move": "Move…",
  "toolbar.rename": "Rename…",
  "toolbar.deleteTitle": "Move to Trash after confirmation",
  "toolbar.delete": "Delete…",
  "status.working": "Working on files…",
  "status.loading": "Loading…",
  "status.columnCount": "{count} columns",
  "status.noWorkspace": "No workspace to explore",
  "status.openWorkspacePrompt":
    "Open a folder or workspace in VS Code.",
  "status.emptyFolder": "Empty folder",
  "status.folderTooltip":
    "{name} · Click: expand/collapse · External files: hold Shift and drop here",
  "status.noExtension": "No extension",
  "status.keyHintMetadata":
    "↑ ↓ select · → open · ← previous column · Enter open file",
  "status.selectedCount": "{count} selected",
  "status.addingFilesPrefix": "Adding files",
  "status.operationTimeout":
    "The file operation is taking too long. Check the result and refresh.",
  "status.operationFailed": "File operation failed.",
  "status.dropMoveTo": "Move to {target}",
  "status.dropCopyTo": "Copy to {target}",
  "status.currentFolder": "current folder",
  "status.selectFileOrFolder": "Select a file or folder.",
  "status.openFolderFirst": "Open the destination folder first.",
  "status.invalidDragPath": "The dragged path is invalid.",
  "status.dropUnsupported":
    "Cannot import this item. Hold Shift while dropping, or right-click → Add files.",
  "status.tooManyItems": "Up to 10,000 items can be added at once.",
  "status.tooLarge": "The total size of files added at once is limited to 1GB.",
  "error.invalidRoot": "Select a valid root.",
  "error.revealLocalOnly":
    "Reveal in Finder / File Explorer only supports local files.",
  "error.invalidTarget": "The destination folder is invalid.",
  "error.selectMoveItems": "Select items to move.",
  "error.moveDialogTitle": "Choose a workspace folder for the selected items",
  "error.moveDialogOpenLabel": "Move here",
  "error.selectOneRename": "Select one item to rename.",
  "error.selectTargetFolder": "Select a folder to add files to.",
  "error.invalidTransfer": "Invalid file transfer information.",
  "error.unsupportedOperation": "Unsupported file operation.",
  "error.currentPathNotFound": "Cannot find the path of the current file.",
  "error.relativeSegment": "Relative path segments are not allowed.",
  "error.queryUnsupported": "Paths with a query or fragment are not supported.",
  "error.outsideWorkspace": "Paths outside the workspace cannot be accessed.",
  "error.symlinkOutside": "This symbolic link points outside the workspace.",
  "error.remoteSymlink":
    "Remote symbolic links do not support safe boundary validation.",
  "error.externalLocalOnly":
    "Opening with an external app is only supported in local file workspaces.",
  "error.externalNeedsTrust":
    "Opening with an external app requires a trusted workspace.",
  "error.externalUnsupportedPlatform":
    "Opening with an external app is not supported on this platform.",
  "error.openInVSCodeFailed":
    "Cannot open in VS Code. Check the installed viewer or open with an external app.",
  "error.trustedRequired": "Changing files requires a trusted workspace.",
  "error.selectDestinationFolder": "Select a destination folder.",
  "error.rootNotMovable": "Workspace roots cannot be moved or deleted.",
  "error.duplicateDestinationName":
    "The destination name cannot be reused in the same operation. Choose another name.",
  "error.invalidName": "Invalid file or folder name.",
  "error.conflictUnresolved": "Could not resolve the name conflict.",
  "error.cannotOverwriteSelf":
    "Cannot overwrite itself or an ancestor folder containing the source.",
  "error.cannotMoveIntoChild":
    "A folder cannot be moved or copied into its own subfolder.",
  "error.cannotMoveIntoItself":
    "A folder cannot be moved into itself or its subfolders.",
  "error.stoppedAfter": "Stopped after completing {completed} item(s). {error}",
  "error.moveRenameFailed":
    "VS Code could not complete the file move/rename.",
  "error.destinationChanged":
    "The destination changed after overwrite confirmation. Try again.",
  "error.invalidPath": "Invalid file path.",
  "error.finishUploadFirst": "Finish the ongoing file addition first.",
  "error.uploadExpired": "The file addition session has expired.",
  "error.invalidFileData": "Invalid file data.",
  "error.invalidTransferOrder": "Invalid file transfer order.",
  "error.rootNotRenamable": "The workspace root cannot be changed.",
  "error.nameExistsNotOverwritten":
    "An item with this name already exists: {name}. It was not overwritten.",
  "error.stoppedAfterTrash":
    "Stopped after moving {completed} item(s) to Trash. Nothing was permanently deleted. {error}",
  "dialog.overwrite": "Overwrite",
  "dialog.overwriteDescription":
    "Move the existing item to Trash and replace it",
  "dialog.saveAs": "Save with another name",
  "dialog.saveAsDescription": "Keep the existing item",
  "dialog.skip": "Skip",
  "dialog.skipDescription": "Skip only this item",
  "dialog.cancel": "Cancel",
  "dialog.cancelDescription": "Stop this operation",
  "dialog.conflictTitle": "An item with this name already exists: {name}",
  "dialog.conflictPlaceholder": "Choose how to handle this",
  "dialog.renameTitle": "Rename",
  "dialog.renamePrompt": "New name for the file or folder",
  "dialog.invalidNameHint": "Enter a file or folder name, not a path.",
  "dialog.moveToTrash": "Move to Trash",
  "dialog.pickFilesTitle": "Select files to copy to FinderView",
  "dialog.pickFilesOpenLabel": "Add files",
  "dialog.trashConfirm":
    "Move {count} item(s) to Trash? Selecting a folder also moves its contents.\n\n{names}{more}",
};

const zhCN: Record<string, string> = {
  "toolbar.selectWorkspace": "选择工作区",
  "toolbar.externalDropTitle":
    "按住 Shift 将外部文件拖放到目标文件夹即可复制。",
  "toolbar.externalFiles": "外部文件：",
  "toolbar.drag": "拖拽",
  "toolbar.refreshTitle": "刷新 (Ctrl/Cmd+R)",
  "toolbar.refresh": "刷新",
  "toolbar.dotFiles": "点(.) 文件",
  "toolbar.sort": "排序",
  "toolbar.sortFoldersFirst": "文件夹优先 · 按名称",
  "toolbar.sortName": "按名称",
  "toolbar.sortModified": "按修改时间",
  "toolbar.workspace": "工作区",
  "toolbar.columnsAria": "分栏浏览器",
  "toolbar.hintSelectFolder": "选择文件夹开始浏览",
  "toolbar.keyHint":
    "拖拽移动 · ⌘/Ctrl·Shift 多选 · Delete 移至废纸篓",
  "toolbar.fileActions": "文件操作",
  "toolbar.openInVSCode": "在 VS Code 中打开",
  "toolbar.openExternal": "用外部应用打开",
  "toolbar.revealInOS": "在 Finder / 文件资源管理器中显示",
  "toolbar.copyPath": "复制路径",
  "toolbar.addFiles": "添加文件…",
  "toolbar.move": "移动到…",
  "toolbar.rename": "重命名…",
  "toolbar.deleteTitle": "确认后移至废纸篓",
  "toolbar.delete": "删除…",
  "status.working": "文件操作中…",
  "status.loading": "加载中…",
  "status.columnCount": "{count} 列",
  "status.noWorkspace": "没有可浏览的工作区",
  "status.openWorkspacePrompt":
    "请在 VS Code 中打开文件夹或工作区。",
  "status.emptyFolder": "空文件夹",
  "status.folderTooltip":
    "{name} · 单击：展开/折叠 · 外部文件：按住 Shift 拖放到此处",
  "status.noExtension": "无扩展名",
  "status.keyHintMetadata":
    "↑ ↓ 选择 · → 打开 · ← 上一列 · Enter 打开文件",
  "status.selectedCount": "已选 {count} 项",
  "status.addingFilesPrefix": "添加文件",
  "status.operationTimeout":
    "文件操作响应延迟。请确认操作结果后刷新。",
  "status.operationFailed": "文件操作失败。",
  "status.dropMoveTo": "移动到 {target}",
  "status.dropCopyTo": "复制到 {target}",
  "status.currentFolder": "当前文件夹",
  "status.selectFileOrFolder": "请选择文件或文件夹。",
  "status.openFolderFirst": "请先打开要放入文件的文件夹。",
  "status.invalidDragPath": "拖拽的路径无效。",
  "status.dropUnsupported":
    "无法导入此项目。请按住 Shift 拖放，或右键 → 添加文件。",
  "status.tooManyItems": "一次最多可添加 10,000 个项目。",
  "status.tooLarge": "一次可添加的文件总大小上限为 1GB。",
  "error.invalidRoot": "请选择有效的工作区根目录。",
  "error.revealLocalOnly":
    "在 Finder / 文件资源管理器中显示仅支持本地文件。",
  "error.invalidTarget": "目标文件夹无效。",
  "error.selectMoveItems": "请选择要移动的项目。",
  "error.moveDialogTitle": "选择要移动到的目标工作区文件夹",
  "error.moveDialogOpenLabel": "移动到此",
  "error.selectOneRename": "请选择一个要重命名的项目。",
  "error.selectTargetFolder": "请选择要放入文件的文件夹。",
  "error.invalidTransfer": "文件传输信息无效。",
  "error.unsupportedOperation": "不支持的文件操作。",
  "error.currentPathNotFound": "找不到当前文件的路径。",
  "error.relativeSegment": "不允许相对路径片段。",
  "error.queryUnsupported": "不支持带查询或 fragment 的路径。",
  "error.outsideWorkspace": "无法访问工作区外的路径。",
  "error.symlinkOutside": "该符号链接指向工作区外部。",
  "error.remoteSymlink": "远程符号链接不支持安全边界校验。",
  "error.externalLocalOnly": "仅本地文件工作区支持用外部应用打开。",
  "error.externalNeedsTrust": "用外部应用打开需要受信任的工作区。",
  "error.externalUnsupportedPlatform": "当前平台不支持用外部应用打开。",
  "error.openInVSCodeFailed":
    "无法在 VS Code 中打开。请检查已安装的查看器，或改用外部应用打开。",
  "error.trustedRequired": "修改文件需要受信任的工作区。",
  "error.selectDestinationFolder": "请选择目标文件夹。",
  "error.rootNotMovable": "不能移动或删除工作区根目录。",
  "error.duplicateDestinationName":
    "同一操作中目标名称不能重复，请选择其他名称。",
  "error.invalidName": "文件/文件夹名称无效。",
  "error.conflictUnresolved": "未能解决名称冲突。",
  "error.cannotOverwriteSelf":
    "不能覆盖自身或包含源项目的上级文件夹。",
  "error.cannotMoveIntoChild": "不能将文件夹移动或复制到其子文件夹。",
  "error.cannotMoveIntoItself": "不能将文件夹移动到自身或其子文件夹。",
  "error.stoppedAfter": "已完成 {completed} 项后中止。{error}",
  "error.moveRenameFailed": "VS Code 未能完成文件移动/重命名。",
  "error.destinationChanged": "覆盖确认后目标已变更，请重试。",
  "error.invalidPath": "文件路径无效。",
  "error.finishUploadFirst": "请先完成正在进行的文件添加。",
  "error.uploadExpired": "文件添加会话已过期。",
  "error.invalidFileData": "文件数据无效。",
  "error.invalidTransferOrder": "文件传输顺序无效。",
  "error.rootNotRenamable": "不能修改工作区根目录。",
  "error.nameExistsNotOverwritten": "已存在同名项目：{name}。未覆盖。",
  "error.stoppedAfterTrash":
    "已将 {completed} 项移至废纸篓后中止。不会永久删除。{error}",
  "dialog.overwrite": "覆盖",
  "dialog.overwriteDescription": "将现有项目移至废纸篓后替换",
  "dialog.saveAs": "另存为",
  "dialog.saveAsDescription": "保留现有项目",
  "dialog.skip": "跳过",
  "dialog.skipDescription": "不处理此项目",
  "dialog.cancel": "取消",
  "dialog.cancelDescription": "中止本次操作",
  "dialog.conflictTitle": "已存在同名项目：{name}",
  "dialog.conflictPlaceholder": "请选择处理方式",
  "dialog.renameTitle": "重命名",
  "dialog.renamePrompt": "文件或文件夹的新名称",
  "dialog.invalidNameHint": "请只输入文件/文件夹名称，不要输入路径。",
  "dialog.moveToTrash": "移至废纸篓",
  "dialog.pickFilesTitle": "选择要复制到 FinderView 的文件",
  "dialog.pickFilesOpenLabel": "添加文件",
  "dialog.trashConfirm":
    "将 {count} 个项目移至废纸篓？选择文件夹时其子项也会一并移入。\n\n{names}{more}",
};

const zhTW: Record<string, string> = {
  "toolbar.selectWorkspace": "選擇工作區",
  "toolbar.externalDropTitle":
    "按住 Shift 將外部檔案拖放到目標資料夾即可複製。",
  "toolbar.externalFiles": "外部檔案：",
  "toolbar.drag": "拖曳",
  "toolbar.refreshTitle": "重新整理 (Ctrl/Cmd+R)",
  "toolbar.refresh": "重新整理",
  "toolbar.dotFiles": "點(.) 檔案",
  "toolbar.sort": "排序",
  "toolbar.sortFoldersFirst": "資料夾優先 · 名稱",
  "toolbar.sortName": "名稱",
  "toolbar.sortModified": "最近修改",
  "toolbar.workspace": "工作區",
  "toolbar.columnsAria": "欄位瀏覽器",
  "toolbar.hintSelectFolder": "選擇資料夾開始瀏覽",
  "toolbar.keyHint":
    "拖曳移動 · ⌘/Ctrl·Shift 多選 · Delete 移至垃圾桶",
  "toolbar.fileActions": "檔案操作",
  "toolbar.openInVSCode": "在 VS Code 中開啟",
  "toolbar.openExternal": "以外部應用程式開啟",
  "toolbar.revealInOS": "在 Finder / 檔案總管中顯示",
  "toolbar.copyPath": "複製路徑",
  "toolbar.addFiles": "新增檔案…",
  "toolbar.move": "移動…",
  "toolbar.rename": "重新命名…",
  "toolbar.deleteTitle": "確認後移至垃圾桶",
  "toolbar.delete": "刪除…",
  "status.working": "檔案操作中…",
  "status.loading": "載入中…",
  "status.columnCount": "{count} 欄",
  "status.noWorkspace": "沒有可瀏覽的工作區",
  "status.openWorkspacePrompt":
    "請在 VS Code 中開啟資料夾或工作區。",
  "status.emptyFolder": "空資料夾",
  "status.folderTooltip":
    "{name} · 按一下：展開/摺疊 · 外部檔案：按住 Shift 拖放到此處",
  "status.noExtension": "沒有副檔名",
  "status.keyHintMetadata":
    "↑ ↓ 選擇 · → 開啟 · ← 上一欄 · Enter 開啟檔案",
  "status.selectedCount": "已選 {count} 項",
  "status.addingFilesPrefix": "新增檔案",
  "status.operationTimeout":
    "檔案操作回應延遲。請確認操作結果後重新整理。",
  "status.operationFailed": "檔案操作失敗。",
  "status.dropMoveTo": "移動到 {target}",
  "status.dropCopyTo": "複製到 {target}",
  "status.currentFolder": "目前資料夾",
  "status.selectFileOrFolder": "請選擇檔案或資料夾。",
  "status.openFolderFirst": "請先開啟要放入檔案的資料夾。",
  "status.invalidDragPath": "拖曳的路徑無效。",
  "status.dropUnsupported":
    "無法匯入此項目。請按住 Shift 拖放，或按右鍵 → 新增檔案。",
  "status.tooManyItems": "一次最多可新增 10,000 個項目。",
  "status.tooLarge": "一次可新增的檔案總大小上限為 1GB。",
  "error.invalidRoot": "請選擇有效的工作區根目錄。",
  "error.revealLocalOnly":
    "在 Finder / 檔案總管中顯示僅支援本機檔案。",
  "error.invalidTarget": "目標資料夾無效。",
  "error.selectMoveItems": "請選擇要移動的項目。",
  "error.moveDialogTitle": "選擇要移動到的目標工作區資料夾",
  "error.moveDialogOpenLabel": "移動到此",
  "error.selectOneRename": "請選擇一個要重新命名的項目。",
  "error.selectTargetFolder": "請選擇要放入檔案的資料夾。",
  "error.invalidTransfer": "檔案傳輸資訊無效。",
  "error.unsupportedOperation": "不支援的檔案操作。",
  "error.currentPathNotFound": "找不到目前檔案的路徑。",
  "error.relativeSegment": "不允許相對路徑片段。",
  "error.queryUnsupported": "不支援帶有查詢或 fragment 的路徑。",
  "error.outsideWorkspace": "無法存取工作區外的路徑。",
  "error.symlinkOutside": "此符號連結指向工作區外部。",
  "error.remoteSymlink": "遠端符號連結不支援安全邊界驗證。",
  "error.externalLocalOnly": "僅本機檔案工作區支援以外部應用程式開啟。",
  "error.externalNeedsTrust": "以外部應用程式開啟需要受信任的工作區。",
  "error.externalUnsupportedPlatform": "目前平台不支援以外部應用程式開啟。",
  "error.openInVSCodeFailed":
    "無法在 VS Code 中開啟。請檢查已安裝的檢視器，或改用外部應用程式開啟。",
  "error.trustedRequired": "修改檔案需要受信任的工作區。",
  "error.selectDestinationFolder": "請選擇目標資料夾。",
  "error.rootNotMovable": "無法移動或刪除工作區根目錄。",
  "error.duplicateDestinationName":
    "同一操作中目標名稱不能重複，請選擇其他名稱。",
  "error.invalidName": "檔案/資料夾名稱無效。",
  "error.conflictUnresolved": "未能解決名稱衝突。",
  "error.cannotOverwriteSelf":
    "無法覆寫自身或包含來源的上層資料夾。",
  "error.cannotMoveIntoChild": "無法將資料夾移動或複製到其子資料夾。",
  "error.cannotMoveIntoItself": "無法將資料夾移動到自身或其子資料夾。",
  "error.stoppedAfter": "已完成 {completed} 項後中止。{error}",
  "error.moveRenameFailed": "VS Code 未能完成檔案移動/重新命名。",
  "error.destinationChanged": "覆寫確認後目標已變更，請重試。",
  "error.invalidPath": "檔案路徑無效。",
  "error.finishUploadFirst": "請先完成正在進行的檔案新增。",
  "error.uploadExpired": "檔案新增工作階段已過期。",
  "error.invalidFileData": "檔案資料無效。",
  "error.invalidTransferOrder": "檔案傳輸順序無效。",
  "error.rootNotRenamable": "無法變更工作區根目錄。",
  "error.nameExistsNotOverwritten": "已存在同名項目：{name}。未覆寫。",
  "error.stoppedAfterTrash":
    "已將 {completed} 項移至垃圾桶後中止。不會永久刪除。{error}",
  "dialog.overwrite": "覆寫",
  "dialog.overwriteDescription": "將現有項目移至垃圾桶後取代",
  "dialog.saveAs": "另存新檔",
  "dialog.saveAsDescription": "保留現有項目",
  "dialog.skip": "略過",
  "dialog.skipDescription": "只略過此項目",
  "dialog.cancel": "取消",
  "dialog.cancelDescription": "中止本次操作",
  "dialog.conflictTitle": "已存在同名項目：{name}",
  "dialog.conflictPlaceholder": "請選擇處理方式",
  "dialog.renameTitle": "重新命名",
  "dialog.renamePrompt": "檔案或資料夾的新名稱",
  "dialog.invalidNameHint": "請只輸入檔案/資料夾名稱，不要輸入路徑。",
  "dialog.moveToTrash": "移至垃圾桶",
  "dialog.pickFilesTitle": "選擇要複製到 FinderView 的檔案",
  "dialog.pickFilesOpenLabel": "新增檔案",
  "dialog.trashConfirm":
    "要將 {count} 個項目移至垃圾桶嗎？選擇資料夾時其子項目也會一併移入。\n\n{names}{more}",
};

export const messages: Record<Locale, Record<string, string>> = {
  ko,
  en,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
};

/** Normalize a VS Code locale or configuration value to a supported locale. */
export function normalizeLocale(raw: string | undefined): Locale {
  const value = (raw ?? "").trim().toLowerCase().replace(/_/g, "-");
  if (!value) return "en";
  if (value === "ko" || value.startsWith("ko-")) return "ko";
  if (
    value === "zh-tw" ||
    value === "zh-hk" ||
    value === "zh-mo" ||
    value === "zh-hant"
  )
    return "zh-TW";
  if (
    value === "zh" ||
    value === "zh-cn" ||
    value === "zh-sg" ||
    value === "zh-hans"
  )
    return "zh-CN";
  return "en";
}

/** Translate a key, substituting {name} placeholders. */
export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>,
): string {
  let text = messages[locale]?.[key] ?? messages.en[key] ?? key;
  if (vars)
    for (const [name, value] of Object.entries(vars))
      text = text.split(`{${name}}`).join(String(value));
  return text;
}
