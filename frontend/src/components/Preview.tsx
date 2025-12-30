import React, { useEffect, useRef, useState } from 'react';
import mermaid_render from 'mermaid';
import { Download, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface PreviewProps {
    code: string;
    isGenerating: boolean;
    renderError: string | null;
    setRenderError: (error: string | null) => void;
    onExportSvg: () => void;
}

export const Preview: React.FC<PreviewProps> = ({ code, renderError, setRenderError, onExportSvg }) => {
    // Zoom & Pan State
    const [zoom, setZoom] = useState<number>(1);
    const [pan, setPan] = useState<{ x: number, y: number }>({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [dragStart, setDragStart] = useState<{ x: number, y: number }>({ x: 0, y: 0 });

    const previewRef = useRef<HTMLDivElement>(null);

    // Render Logic
    useEffect(() => {
        const render = async () => {
            if (!code) return;
            try {
                const id = 'mermaid-svg-' + Date.now();
                if (await mermaid_render.parse(code)) {
                    const { svg } = await mermaid_render.render(id, code);
                    const container = document.getElementById('mermaid-preview-container');
                    if (container) {
                        container.innerHTML = svg;
                    }
                    if (renderError) setRenderError(null);
                }
            } catch (err: any) {
                setRenderError(err.str || err.message || "Syntax error");
            }
        };
        render();
    }, [code]);

    // Handlers
    const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 5));
    const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.2));
    const handleResetZoom = () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging) {
            setPan({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleWheel = (e: React.WheelEvent) => {
        const scaleAmount = -e.deltaY * 0.001;
        setZoom(prev => Math.min(Math.max(prev + scaleAmount, 0.2), 5));
    };

    return (
        <div
            className="pane-preview"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
            style={{ cursor: isDragging ? 'grabbing' : 'grab', position: 'relative', overflow: 'hidden', height: '100%', width: '100%', display: 'flex' }}
        >
            {/* Toolbar Overlay */}
            <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem', zIndex: 20 }}>
                {/* Export Group */}
                <div style={{ display: 'flex', gap: '1px', background: '#334155', borderRadius: '6px', overflow: 'hidden', border: '1px solid #334155' }}>
                    <button className="tab-btn" onClick={onExportSvg} style={{ background: 'rgba(30, 41, 59, 0.9)', borderRadius: 0, border: 'none' }} title="Export SVG"><Download size={16} /></button>
                </div>

                {/* Zoom Group */}
                <div style={{ display: 'flex', gap: '1px', background: '#334155', borderRadius: '6px', overflow: 'hidden', border: '1px solid #334155', marginLeft: '0.5rem' }}>
                    <button className="tab-btn" onClick={handleZoomIn} style={{ background: 'rgba(30, 41, 59, 0.9)', borderRadius: 0, border: 'none', padding: '0.6rem' }} title="Zoom In"><ZoomIn size={18} /></button>
                    <button className="tab-btn" onClick={handleZoomOut} style={{ background: 'rgba(30, 41, 59, 0.9)', borderRadius: 0, border: 'none', padding: '0.6rem' }} title="Zoom Out"><ZoomOut size={18} /></button>
                    <button className="tab-btn" onClick={handleResetZoom} style={{ background: 'rgba(30, 41, 59, 0.9)', borderRadius: 0, border: 'none', padding: '0.6rem' }} title="Reset Zoom"><Maximize2 size={18} /></button>
                </div>
            </div>

            <div
                ref={previewRef}
                style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'center',
                    transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                }}
            >
                <div id="mermaid-preview-container" className="mermaid-container" />
            </div>
        </div>
    );
};
