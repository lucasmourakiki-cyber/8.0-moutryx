import { BrandKit, CreativeFormat, CreativeOverlaySettings } from '../types';

export interface CanvasExportOptions {
  imageUrl: string;
  headline: string;
  subtitle: string;
  cta: string;
  badgeText: string;
  format: CreativeFormat;
  brandKit: BrandKit;
  overlaySettings: CreativeOverlaySettings;
}

export async function exportCreativeToCanvas(
  options: CanvasExportOptions
): Promise<string> {
  const {
    imageUrl,
    headline,
    subtitle,
    cta,
    badgeText,
    format,
    brandKit,
    overlaySettings,
  } = options;

  let width = 1080;
  let height = 1080;

  if (format === 'story_instagram' || format === 'capa_reels') {
    width = 1080;
    height = 1920;
  } else if (format === 'feed_vertical') {
    width = 1080;
    height = 1350;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas context not available');
  }

  // 1. Load Background Photographic Image
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = imageUrl;

  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => {
      // If cross-origin fails, proceed with gradient fallback
      resolve(null);
    };
  });

  try {
    ctx.drawImage(img, 0, 0, width, height);
  } catch (e) {
    // Fallback background color if image failed to draw
    ctx.fillStyle = '#123C2A';
    ctx.fillRect(0, 0, width, height);
  }

  // 2. High-Legibility Gradients
  const primaryColor = brandKit.primaryColor || '#123C2A';
  const accentColor = brandKit.accentColor || '#D8C7A3';
  const layout = overlaySettings.theme || 'bold_banner';

  // Top gradient for logo / badge
  const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.25);
  topGrad.addColorStop(0, 'rgba(10, 15, 20, 0.85)');
  topGrad.addColorStop(1, 'rgba(10, 15, 20, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, height * 0.25);

  // Bottom gradient for headlines & CTA
  const botGrad = ctx.createLinearGradient(0, height * 0.45, 0, height);
  botGrad.addColorStop(0, 'rgba(10, 15, 20, 0)');
  botGrad.addColorStop(0.5, 'rgba(10, 15, 20, 0.7)');
  botGrad.addColorStop(1, 'rgba(10, 15, 20, 0.95)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, height * 0.45, width, height * 0.55);

  // 3. Draw Top Badge & Brand Name
  const topPadding = height * 0.05;
  const leftPadding = width * 0.06;
  const rightPadding = width * 0.06;

  if (overlaySettings.showBadges && badgeText) {
    ctx.font = `900 ${Math.round(width * 0.026)}px sans-serif`;
    const badgeMetrics = ctx.measureText(badgeText.toUpperCase());
    const badgeW = badgeMetrics.width + 30;
    const badgeH = Math.round(height * 0.038);

    ctx.fillStyle = accentColor;
    roundRect(ctx, leftPadding, topPadding, badgeW, badgeH, 8);
    ctx.fill();

    ctx.fillStyle = primaryColor;
    ctx.fillText(badgeText.toUpperCase(), leftPadding + 15, topPadding + badgeH * 0.68);
  }

  if (overlaySettings.showLogo) {
    const brandName = brandKit.tradeName || 'MOUTRYX';
    ctx.font = `800 ${Math.round(width * 0.028)}px sans-serif`;
    const nameMetrics = ctx.measureText(brandName);
    const logoW = nameMetrics.width + 34;
    const logoH = Math.round(height * 0.038);
    const logoX = width - rightPadding - logoW;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    roundRect(ctx, logoX, topPadding, logoW, logoH, 8);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(brandName, logoX + 17, topPadding + logoH * 0.68);
  }

  // 4. Draw Bottom Content (Headline, Subtitle, CTA & Contact Bar)
  let currentY = height * 0.70;
  if (format === 'story_instagram') {
    currentY = height * 0.68;
  }

  // Headline
  if (overlaySettings.showHeadline && headline) {
    ctx.fillStyle = '#FFFFFF';
    const headFontSize = Math.round(width * 0.048);
    ctx.font = `900 ${headFontSize}px sans-serif`;

    // Wrap headline into lines
    const maxTextWidth = width - leftPadding - rightPadding;
    const lines = wrapText(ctx, headline.toUpperCase(), maxTextWidth);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 3;

    for (const line of lines) {
      ctx.fillText(line, leftPadding, currentY);
      currentY += headFontSize * 1.18;
    }

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    currentY += 8;
  }

  // Subtitle
  if (overlaySettings.showSubtitle && subtitle) {
    ctx.fillStyle = '#E2E8F0';
    const subFontSize = Math.round(width * 0.028);
    ctx.font = `500 ${subFontSize}px sans-serif`;
    const subLines = wrapText(ctx, subtitle, width - leftPadding - rightPadding);

    for (const line of subLines.slice(0, 2)) {
      ctx.fillText(line, leftPadding, currentY);
      currentY += subFontSize * 1.25;
    }
    currentY += 16;
  }

  // CTA Button
  if (overlaySettings.showCta && cta) {
    ctx.font = `900 ${Math.round(width * 0.026)}px sans-serif`;
    const ctaMetrics = ctx.measureText(cta.toUpperCase());
    const ctaW = ctaMetrics.width + 44;
    const ctaH = Math.round(height * 0.044);

    ctx.fillStyle = accentColor;
    roundRect(ctx, leftPadding, currentY, ctaW, ctaH, 12);
    ctx.fill();

    ctx.fillStyle = primaryColor;
    ctx.fillText(cta.toUpperCase(), leftPadding + 22, currentY + ctaH * 0.66);

    currentY += ctaH + 18;
  }

  // Contact Footer Bar
  if (overlaySettings.showContact) {
    const barH = Math.round(height * 0.048);
    const barY = height - topPadding - barH;
    const barW = width - leftPadding - rightPadding;

    ctx.fillStyle = `${primaryColor}F0`;
    roundRect(ctx, leftPadding, barY, barW, barH, 12);
    ctx.fill();

    // Bottom gold accent line
    ctx.fillStyle = accentColor;
    ctx.fillRect(leftPadding, barY + barH - 4, barW, 4);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(width * 0.024)}px sans-serif`;

    const phoneText = `WhatsApp: ${brandKit.whatsapp || '(66) 99655-2244'}`;
    const instaText = brandKit.instagram || '@empresa';

    ctx.fillText(phoneText, leftPadding + 20, barY + barH * 0.58);

    const instaMetrics = ctx.measureText(instaText);
    ctx.fillText(instaText, leftPadding + barW - instaMetrics.width - 20, barY + barH * 0.58);
  }

  return canvas.toDataURL('image/png');
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = words[0] || '';

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const width = ctx.measureText(currentLine + ' ' + word).width;
    if (width < maxWidth) {
      currentLine += ' ' + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
