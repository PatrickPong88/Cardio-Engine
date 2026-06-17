import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Card } from '../components/Card';
import { Header, Screen } from '../components/Screen';
import { Text } from '../components/Text';
import { educationArticles } from '../data/education';
import { colors, spacing } from '../theme';

export function LearnScreen() {
  const [openId, setOpenId] = useState(educationArticles[0].id);

  return (
    <Screen>
      <Header>
        <Text variant="caption">每篇不超过 2 分钟</Text>
        <Text variant="title">运动科学极简课</Text>
      </Header>

      {educationArticles.map((article) => {
        const open = openId === article.id;
        return (
          <Pressable key={article.id} onPress={() => setOpenId(open ? '' : article.id)}>
            <Card style={styles.article}>
              <View style={styles.articleHeader}>
                <View style={styles.articleIcon}>
                  <Ionicons name={iconFor(article.category)} size={19} color={colors.background} />
                </View>
                <View style={styles.articleTitle}>
                  <Text variant="headline">{article.title}</Text>
                  <Text variant="caption">{article.subtitle}</Text>
                </View>
                <Text variant="caption">{article.readTimeMinutes} 分钟</Text>
              </View>
              {open ? <Text variant="caption" style={styles.content}>{article.content}</Text> : null}
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}

function iconFor(category: string): keyof typeof Ionicons.glyphMap {
  if (category === 'hiit') return 'flash';
  if (category === 'vo2max') return 'speedometer';
  if (category === 'mitochondria') return 'cellular';
  return 'leaf';
}

const styles = StyleSheet.create({
  article: {
    gap: spacing.md
  },
  articleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md
  },
  articleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center'
  },
  articleTitle: {
    flex: 1,
    gap: 2
  },
  content: {
    color: colors.textSecondary
  }
});
