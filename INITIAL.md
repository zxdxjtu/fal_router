新建一个Next.js视频生成工程，分为前后端。
功能列表：

1. 支持文本生成图片
2. 支持文本生成视频
3. 支持文本+首帧图片生成视频
4. 支持文本+多张图片生成视频
5. 支持文本拆分分镜剧本

前端主要是呈现这些Demo功能
后端采用fal平台的vercel integrations实现功能，使用FAL的JavaScript / TypeScript Client
我的FAL API Key：[已移除，请使用环境变量 FAL_KEY]
认真阅读FAL文档：
vercel接入：https://docs.fal.ai/model-apis/integrations/vercel
文生图：https://docs.fal.ai/model-apis/guides/generate-images-from-text
图生视频：https://docs.fal.ai/model-apis/guides/generate-videos-from-image
FAL官网：https://fal.ai/dashboard
与 Vercel AI SDK 集成（ai-sdk） ￼

在需要同时接入多家模型时，可以用 `@ai-sdk/fal` Provider：

```ts
import { fal } from '@ai-sdk/fal'
import { experimental_generateImage as generateImage } from 'ai'

const { image } = await generateImage({
  model: fal.image('fal-ai/flux/dev'),
  prompt: 'A vintage travel poster of Shanghai',
})
```

提示词参考：/Users/a1/Desktop/repo/fal-demo/examples
