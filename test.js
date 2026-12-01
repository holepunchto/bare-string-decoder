const test = require('brittle')
const Buffer = require('bare-buffer')
const { StringDecoder } = require('.')

test('basic', (t) => {
  const decoder = new StringDecoder('utf8')

  const cent = Buffer.from([0xc2, 0xa2])
  t.is(decoder.write(cent), '¢')

  const euro = Buffer.from([0xe2, 0x82, 0xac])
  t.is(decoder.write(euro), '€')
})

test('gradual', (t) => {
  const decoder = new StringDecoder('utf8')

  decoder.write(Buffer.from([0xe2]))
  decoder.write(Buffer.from([0x82]))

  t.is(decoder.end(Buffer.from([0xac])), '€')
})

test('utf16le surrogate pair split across writes', (t) => {
  const decoder = new StringDecoder('utf16le')

  const result =
    decoder.write(Buffer.from([0x3d, 0xd8, 0x00])) +
    decoder.write(Buffer.from([0xde])) +
    decoder.end()

  t.is(result, '\u{1f600}')
})

test('base64 groups split across writes', (t) => {
  const decoder = new StringDecoder('base64')

  const result = decoder.write(Buffer.from('ab')) + decoder.write(Buffer.from('cd')) + decoder.end()

  t.is(result, 'YWJjZA==')
})

test('byte order mark is kept', (t) => {
  const decoder = new StringDecoder('utf8')

  t.is(decoder.end(Buffer.from([0xef, 0xbb, 0xbf, 0x61])), '﻿a')
})

test('end flushes incomplete sequence', (t) => {
  const decoder = new StringDecoder('utf8')

  t.is(decoder.write(Buffer.from([0xe2, 0x82])), '')
  t.is(decoder.end(), '�')
  t.is(decoder.write(Buffer.from([0xac])), '�')
})
