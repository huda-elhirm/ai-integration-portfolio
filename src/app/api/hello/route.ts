// in Spring: @RestController + @GetMapping("/api/hello")
// In Next.js: export a function named after the HTTP verb (GET, POST, etc.) that takes a NextRequest and returns a NextResponse

import { NextResponse } from 'next/server'

export async function GET () {
    return NextResponse.json({message: 'Hello from Next.js!'})
}

