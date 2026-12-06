---
sidebar: false
---

<script setup>
import { data as years } from './archive.data'
</script>

# 年份归档

<section v-for="year in years" :key="year.text">
  <h2 :id="year.text.slice(0, 4)">{{ year.text }}</h2>
  <ul>
    <li v-for="issue in year.items" :key="issue.link">
      <a :href="issue.link">{{ issue.text }}</a>
    </li>
  </ul>
</section>
