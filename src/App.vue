<script setup>
import { ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

const count = ref(0)
const text = ref('')
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>ทดสอบ shadcn-vue</CardTitle>
        <CardDescription>
          หากเห็นกรอบการ์ด ปุ่ม และสีสันสวยงาม แสดงว่าติดตั้งสำเร็จแล้ว
        </CardDescription>
      </CardHeader>

      <CardContent class="space-y-4">
        <div class="space-y-2">
          <p class="text-sm font-medium">ลองพิมพ์ข้อความ:</p>
          <Input v-model="text" placeholder="พิมพ์อะไรก็ได้ที่นี่..." />
          <p v-if="text" class="text-xs text-muted-foreground">
            ข้อความของคุณ: {{ text }}
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          <Button @click="count++">
            คลิกนับจำนวน: {{ count }}
          </Button>
          <Button variant="secondary" @click="count = 0">
            รีเซ็ต
          </Button>
          <Button variant="outline">
            Outline
          </Button>
          <Button variant="destructive">
            Destructive
          </Button>
        </div>
      </CardContent>

      <CardFooter class="text-xs text-muted-foreground">
        Vue 3 + Tailwind CSS v4 + shadcn-vue
      </CardFooter>
    </Card>
  </div>
</template>
