function arrayBufferToString(buffer) {
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8").decode(buffer);
  }

  const bytes = new Uint8Array(buffer);
  let result = "";
  for (let i = 0; i < bytes.length; i += 1) {
    result += String.fromCharCode(bytes[i]);
  }

  try {
    return decodeURIComponent(escape(result));
  } catch (error) {
    return result;
  }
}

function parseChunkPayload(chunkText) {
  const normalized = (chunkText || "").replace(/\r\n/g, "\n");
  const blocks = normalized.split("\n\n");
  const payloads = [];

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i].trim();
    if (!block) continue;

    const lines = block.split("\n");
    for (let j = 0; j < lines.length; j += 1) {
      const line = lines[j];
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      payloads.push(data);
    }
  }

  return payloads;
}

function streamChat(options) {
  const {
    cozeConfig,
    message,
    userId,
    conversationId,
    onMessage,
    onComplete,
    onError
  } = options || {};

  if (!cozeConfig || !cozeConfig.apiBase || !cozeConfig.token || !cozeConfig.botId) {
    onError && onError(new Error("Coze 配置不完整"));
    return function noop() {};
  }

  const payload = {
    bot_id: String(cozeConfig.botId),
    user_id: String(userId || "anonymous"),
    stream: true,
    auto_save_history: true,
    additional_messages: [
      {
        role: "user",
        content: String(message || ""),
        content_type: "text"
      }
    ]
  };

  if (conversationId) {
    payload.conversation_id = String(conversationId);
  }

  let fullContent = "";
  let latestConversationId = conversationId || "";
  let done = false;
  let responseBuffer = "";

  const requestTask = wx.request({
    url: `${cozeConfig.apiBase.replace(/\/+$/, "")}/v3/chat`,
    method: "POST",
    header: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cozeConfig.token}`
    },
    data: payload,
    enableChunked: true,
    success(res) {
      if (res.statusCode !== 200 && !done) {
        done = true;
        onError && onError(new Error(`请求失败: ${res.statusCode}`));
        return;
      }

      if (!done) {
        done = true;
        onComplete &&
          onComplete(fullContent, {
            conversation_id: latestConversationId || "",
            statusCode: res.statusCode
          });
      }
    },
    fail(err) {
      if (done) return;
      done = true;
      onError && onError(err || new Error("请求失败"));
    }
  });

  if (requestTask && typeof requestTask.onChunkReceived === "function") {
    requestTask.onChunkReceived((response) => {
      if (done) return;
      try {
        responseBuffer += arrayBufferToString(response.data);
        const chunks = responseBuffer.split("\n\n");
        responseBuffer = chunks.pop() || "";

        for (let i = 0; i < chunks.length; i += 1) {
          const payloads = parseChunkPayload(chunks[i]);
          for (let j = 0; j < payloads.length; j += 1) {
            const raw = payloads[j];
            let event;
            try {
              event = JSON.parse(raw);
            } catch (error) {
              continue;
            }

            if (event.conversation_id) {
              latestConversationId = event.conversation_id;
            }

            if (event.type === "answer" && event.content) {
              fullContent += event.content;
              onMessage && onMessage(event.content);
            }

            if (event.type === "error") {
              done = true;
              onError && onError(new Error(event.content || "Coze 对话失败"));
              return;
            }
          }
        }
      } catch (error) {
        done = true;
        onError && onError(error);
      }
    });
  }

  return function cancel() {
    if (done) return;
    done = true;
    if (requestTask && typeof requestTask.abort === "function") {
      requestTask.abort();
    }
  };
}

module.exports = {
  streamChat
};
