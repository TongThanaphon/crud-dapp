'use client'

import { Keypair, PublicKey } from '@solana/web3.js'
import { useState } from 'react'
import { ExplorerLink } from '../cluster/cluster-ui'
import { useCounterProgram, useCounterProgramAccount } from './counter-data-access'
import { ellipsify } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { useWallet } from '@solana/wallet-adapter-react'
import { Space } from 'lucide-react'

export function CounterCreate() {
  const { createJournalEntry } = useCounterProgram()
  const { publicKey } = useWallet()

  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')

  const isFormValid = title.trim() !== '' && message.trim() !== ''

  const handleSubmit = () => {
    if (publicKey && isFormValid) {
      createJournalEntry.mutateAsync({ title, message, owner: publicKey })
    }
  }

  if (!publicKey) {
    return (
      <div className="alert alert-warning flex justify-center">
        <span>Please connect your wallet to create a journal entry.</span>
      </div>
    )
  }

  return (
    <div>
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="input input-bordered w-full max-wxs"
      />
      <textarea
        placeholder="Message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="textarea textarea-bordered w-full max-w-xs mt-2"
      />

      <Button className="mt-4" onClick={handleSubmit} disabled={!isFormValid || createJournalEntry.isPending}>
        Create Journal Entry
      </Button>
    </div>
  )
}

export function CounterList() {
  const { accounts, getProgramAccount } = useCounterProgram()

  if (getProgramAccount.isLoading) {
    return <span className="loading loading-spinner loading-lg"></span>
  }
  if (!getProgramAccount.data?.value) {
    return (
      <div className="alert alert-info flex justify-center">
        <span>Program account not found. Make sure you have deployed the program and are on the correct cluster.</span>
      </div>
    )
  }
  return (
    <div className={'space-y-6'}>
      {accounts.isLoading ? (
        <span className="loading loading-spinner loading-lg"></span>
      ) : accounts.data?.length ? (
        <div className="grid md:grid-cols-2 gap-4">
          {accounts.data?.map((account) => (
            <CounterCard key={account.publicKey.toString()} account={account.publicKey} />
          ))}
        </div>
      ) : (
        <div className="text-center">
          <h2 className={'text-2xl'}>No accounts</h2>
          No accounts found. Create one above to get started.
        </div>
      )}
    </div>
  )
}

function CounterCard({ account }: { account: PublicKey }) {
  const { accountQuery, updateJournalEntry, deleteJournalEntry } = useCounterProgramAccount({
    account,
  })
  const { publicKey } = useWallet()

  const [message, setMessage] = useState('')
  const title = accountQuery.data?.title || ''

  const isFormValud = message.trim() !== ''

  const handleSubmit = () => {
    if (publicKey && isFormValud) {
      updateJournalEntry.mutateAsync({ title, message, owner: publicKey })
    }
  }

  if (!publicKey) {
    return (
      <div className="alert alert-warning flex justify-center">
        <span>Please connect your wallet to view journal entries.</span>
      </div>
    )
  }

  return accountQuery.isLoading ? (
    <span className="loading loading-spinner loading-lg"></span>
  ) : (
    <Card>
      <CardHeader>
        <CardTitle onClick={() => accountQuery.refetch()}>{title}</CardTitle>
        <CardDescription>{account.toString()}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>{accountQuery.data?.message}</p>
        <textarea
          placeholder="New Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="textarea textarea-bordered w-full"
        />
        <div className="flex space-x-2">
          <Button onClick={handleSubmit} disabled={!isFormValud || updateJournalEntry.isPending}>
            Update Message
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              if (accountQuery.data?.title) {
                deleteJournalEntry.mutate(accountQuery.data.title)
              }
            }}
            disabled={deleteJournalEntry.isPending}
          >
            Delete Entry
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
