import React, { useEffect, useRef } from 'react';

// CodeMirror 6 imports
import { EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { defaultKeymap } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { oneDark } from '@codemirror/theme-one-dark';
import { basicSetup } from 'codemirror';

import ACTIONS from '../Actions';

const Editor = ({ socketRef, roomId, onCodeChange }) => {
  const editorRef = useRef(null);
  const viewRef = useRef(null);

  useEffect(() => {
    if (!editorRef.current || viewRef.current) return;

    // Initialize CodeMirror 6
    viewRef.current = new EditorView({
      state: EditorState.create({
        doc: '',
        extensions: [
          basicSetup,
          javascript({ jsx: true }),
          oneDark,
          closeBrackets(),
          keymap.of([...defaultKeymap, ...closeBracketsKeymap]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              const code = update.state.doc.toString();
              onCodeChange(code);
              socketRef.current.emit(ACTIONS.CODE_CHANGE, {
                roomId,
                code,
              });
            }
          }),
        ],
      }),
      parent: editorRef.current,
    });

    return () => {
      if (viewRef.current) {
        viewRef.current.destroy();
        viewRef.current = null;
      }
    };
    
  }, []);

  useEffect(() => {
    if (socketRef.current) {
      socketRef.current.on(ACTIONS.CODE_CHANGE, ({ code }) => {
        const currentCode = viewRef.current?.state.doc.toString();
        if (code !== null && code !== currentCode) {
          viewRef.current.dispatch({
            changes: {
              from: 0,
              to: currentCode.length,
              insert: code,
            },
          });
        }
      });
    }

    return () => {
    if (socketRef.current) {
      socketRef.current.off(ACTIONS.CODE_CHANGE); // ✅ Safe check
    }
  };
}, [socketRef.current]);

  return <div ref={editorRef} style={{ height: '400px', border: '1px solid #ccc' }} />;
};

export default Editor;
