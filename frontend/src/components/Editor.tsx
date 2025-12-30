import React, { type ChangeEvent } from 'react';

interface EditorProps {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    placeholder?: string;
}

export const Editor: React.FC<EditorProps> = ({ value, onChange, disabled, placeholder }) => {
    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        onChange(e.target.value);
    };

    return (
        <textarea
            className="editor-textarea custom-scrollbar"
            placeholder={placeholder || "Describe your diagram here..."}
            value={value}
            onChange={handleChange}
            disabled={disabled}
            spellCheck="false"
            style={{ flex: 1, resize: 'none', padding: '1.5rem', height: '100%', border: 'none', outline: 'none', background: 'transparent', color: 'inherit', fontFamily: 'inherit' }}
        />
    );
};
