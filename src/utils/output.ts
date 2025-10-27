import { GeminiSummaryResponse } from '../types/gemini';
import { OutputFormat } from '../types/config';
import { formatDate } from './date';

export function formatOutput(
  summary: GeminiSummaryResponse,
  format: OutputFormat = 'text',
  intercomAppId?: string
): string {
  switch (format) {
    case 'json':
      return formatAsJson(summary);
    case 'markdown':
      return formatAsMarkdown(summary, intercomAppId);
    case 'text':
    default:
      return formatAsText(summary, intercomAppId);
  }
}

function buildIntercomUrl(appId: string, conversationId: string): string {
  return `https://app.intercom.com/a/apps/${appId}/inbox/inbox/conversation/${conversationId}`;
}

function formatAsText(summary: GeminiSummaryResponse, intercomAppId?: string): string {
  const lines: string[] = [];

  lines.push('='.repeat(80));
  lines.push('Daily Conversation Summary');
  lines.push(`Generated at: ${formatDate(summary.generatedAt)}`);
  lines.push('='.repeat(80));
  lines.push('');

  lines.push('SUMMARY');
  lines.push('-'.repeat(80));
  lines.push(summary.summary);
  lines.push('');

  if (summary.keyTopics.length > 0) {
    lines.push('KEY TOPICS');
    lines.push('-'.repeat(80));
    summary.keyTopics.forEach((topicItem, index) => {
      lines.push(`${index + 1}. ${topicItem.topic}`);
      if (topicItem.conversationIds.length > 0) {
        if (intercomAppId) {
          topicItem.conversationIds.forEach((convId) => {
            lines.push(`   - ${buildIntercomUrl(intercomAppId, convId)}`);
          });
        } else {
          lines.push(`   Related conversations: ${topicItem.conversationIds.join(', ')}`);
        }
      }
    });
    lines.push('');
  }

  if (summary.urgentIssues.length > 0) {
    lines.push('URGENT ISSUES');
    lines.push('-'.repeat(80));
    summary.urgentIssues.forEach((issueItem, index) => {
      lines.push(`${index + 1}. ${issueItem.topic}`);
      if (issueItem.conversationIds.length > 0) {
        if (intercomAppId) {
          issueItem.conversationIds.forEach((convId) => {
            lines.push(`   - ${buildIntercomUrl(intercomAppId, convId)}`);
          });
        } else {
          lines.push(`   Related conversations: ${issueItem.conversationIds.join(', ')}`);
        }
      }
    });
    lines.push('');
  }

  if (summary.trends.length > 0) {
    lines.push('TRENDS');
    lines.push('-'.repeat(80));
    summary.trends.forEach((trendItem, index) => {
      lines.push(`${index + 1}. ${trendItem.topic}`);
      if (trendItem.conversationIds.length > 0) {
        if (intercomAppId) {
          trendItem.conversationIds.forEach((convId) => {
            lines.push(`   - ${buildIntercomUrl(intercomAppId, convId)}`);
          });
        } else {
          lines.push(`   Related conversations: ${trendItem.conversationIds.join(', ')}`);
        }
      }
    });
    lines.push('');
  }

  lines.push('='.repeat(80));

  return lines.join('\n');
}

function formatAsMarkdown(summary: GeminiSummaryResponse, intercomAppId?: string): string {
  const lines: string[] = [];

  lines.push('# Daily Conversation Summary');
  lines.push('');
  lines.push(`**Generated at:** ${formatDate(summary.generatedAt)}`);
  lines.push('');

  lines.push('## Summary');
  lines.push('');
  lines.push(summary.summary);
  lines.push('');

  if (summary.keyTopics.length > 0) {
    lines.push('## Key Topics');
    lines.push('');
    summary.keyTopics.forEach((topicItem) => {
      lines.push(`- **${topicItem.topic}**`);
      if (topicItem.conversationIds.length > 0) {
        if (intercomAppId) {
          topicItem.conversationIds.forEach((convId) => {
            const url = buildIntercomUrl(intercomAppId, convId);
            lines.push(`  - [View conversation](${url})`);
          });
        } else {
          lines.push(`  - Related conversations: ${topicItem.conversationIds.join(', ')}`);
        }
      }
    });
    lines.push('');
  }

  if (summary.urgentIssues.length > 0) {
    lines.push('## Urgent Issues');
    lines.push('');
    summary.urgentIssues.forEach((issueItem) => {
      lines.push(`- **${issueItem.topic}**`);
      if (issueItem.conversationIds.length > 0) {
        if (intercomAppId) {
          issueItem.conversationIds.forEach((convId) => {
            const url = buildIntercomUrl(intercomAppId, convId);
            lines.push(`  - [View conversation](${url})`);
          });
        } else {
          lines.push(`  - Related conversations: ${issueItem.conversationIds.join(', ')}`);
        }
      }
    });
    lines.push('');
  }

  if (summary.trends.length > 0) {
    lines.push('## Trends');
    lines.push('');
    summary.trends.forEach((trendItem) => {
      lines.push(`- **${trendItem.topic}**`);
      if (trendItem.conversationIds.length > 0) {
        if (intercomAppId) {
          trendItem.conversationIds.forEach((convId) => {
            const url = buildIntercomUrl(intercomAppId, convId);
            lines.push(`  - [View conversation](${url})`);
          });
        } else {
          lines.push(`  - Related conversations: ${trendItem.conversationIds.join(', ')}`);
        }
      }
    });
    lines.push('');
  }

  return lines.join('\n');
}

function formatAsJson(summary: GeminiSummaryResponse): string {
  return JSON.stringify(summary, null, 2);
}

export function saveOutput(content: string, filePath?: string): void {
  if (!filePath) {
    console.log(content);
    return;
  }

  const fs = require('fs');
  const path = require('path');

  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`Output saved to: ${filePath}`);
}
