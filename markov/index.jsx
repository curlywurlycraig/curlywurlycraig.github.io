import { hic, apply, render } from "./vdom.js";
import { withState, compose } from "./hoc.js";
import { ParseContext, parseJS } from "./parse/parser.js";
import { reply } from "./markov.js"

const Messages = ({ messages }) => {
  const messageEls = messages.map(message => (
    <div class={message.isBot ? "message-bot" : "message-human"}>
      <p>{ message.text }</p>
    </div>
  ));

  return <div class="messages-container">
    {messageEls}
  </div>
}

const Editor = compose(
  withState({
    width: 0,
    textareaRef: { value: null },
    preRef: { value: null }
  }),

  ({ value, onChange, textareaRef, preRef, ref }) => {
    const computeSpans = () => {
      const tok = new ParseContext(value);
      parseResult = parseJS(tok);
      
      if (tok.tokens.length === 0) {
        return [value];
      }
      
      return tok.tokens.reduce((resultEls, currToken, currIdx, orig) => {
        const prevToken = orig[currIdx - 1];
        const soFar = prevToken?.end || 0;
        
        if (currToken.start > soFar) {
          resultEls.push(value.slice(soFar, currToken.start));
        }

        const className = `parsed_${currToken.type}`;
        const spanContents = value.slice(currToken.start, currToken.end);
        resultEls.push(<span class={className}>{ spanContents }</span>);

        if (currIdx === orig.length - 1) {
          resultEls.push(value.slice(currToken.end));
        }
        return resultEls;
      }, []);
    }

    const resizeTextarea = () => {
      const textareaEl = textareaRef.value;
      if (textareaEl) {
        textareaEl.style.height = preRef.value.scrollHeight + 20;
      }
    }

    const onInputChange = (v) => {
      onChange(v);
      resizeTextarea();
    }

    const onTextareaRef = ref => {
      textareaRef.value = ref;
    }

    const onPreRef = ref => {
      preRef.value = ref;
    }

    return (
      <div ref={ref} class="editor_container">
        <textarea ref={onTextareaRef} class="editor_textarea" value={value} input={e => onInputChange(e.target.value)} />
        <pre ref={onPreRef} class="editor_draw">
          <code>
            { computeSpans() }
          </code>
        </pre>
      </div>
    );
  }
)

const Main = compose(
  withState({
    messages: [],
    messageInput: "",
  }),

  ({ messages, setMessages, messageInput, setMessageInput, ref }) => {
    return (
      <div class="chat-container" ref={ref}>
        <Messages messages={messages} />

        <form id="chat-form" onSubmit={}>
            <div class="input-container">
                <input
                  class="text-input"
                  id="text-input"
                  placeholder="tell me your woes"
                  type="text"
                  value={messageInput}
                  onChange={e => setMessageInput(e.value)} />
                <input class="submit-button" type="submit" value="Send" onSubmit={} />
            </div>
        </form>
      </div>
    );
  }
)

const mainEl = document.getElementById("chat-container");
apply(render(<Main />), mainEl);
