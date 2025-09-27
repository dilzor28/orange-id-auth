# Orange ID Authentication Component

A reusable Angular component for integrating Orange ID authentication into your application. This component provides a clean, consistent interface for Google, Apple, and Email authentication through Orange ID.

## Features

- **Multiple Authentication Methods**: Support for Google, Apple, and Email authentication
- **Reusable**: Can be used in both sign-in and sign-up flows
- **Customizable**: Configurable options and styling
- **Event-Driven**: Emits events for authentication lifecycle management
- **Loading States**: Built-in loading indicators and disabled states
- **Error Handling**: Comprehensive error handling with user-friendly messages

## Installation

The component is already included in the shared components directory. Import it in your module or component:

```typescript
import { OrangeIdAuthComponent } from 'app/shared/components/orange-id-auth/orange-id-auth.component';
// Or import everything from the index
import { OrangeIdAuthComponent, OrangeIdService } from 'app/shared/components/orange-id-auth';
```

## Environment Variable Setup

To use environment variables for Orange ID configuration, you need to set up the environment variables in your deployment environment or build process. The component will look for these variables in `window.__env`:

- `ORANGE_ID_BASE_URL`: The base URL for Orange ID API
- `ORANGE_ID_AUTH_CALLBACK_URL`: The callback URL for authentication
- `ORANGE_ID_TENANT_ID`: Your Orange ID tenant ID
- `ORANGE_ID_SUBSCRIPTION_KEY`: Your Orange ID subscription key
- `ORANGE_ID_WALLET_CONNECT_ID`: Your WalletConnect project ID (optional)

### Setting Environment Variables

For development, you can set these in your build process or create a script to inject them into `window.__env`. For production, set them in your deployment environment.

## Basic Usage

### Simple Integration

```html
<orange-id-auth></orange-id-auth>
```

### With Custom Configuration

```html
<orange-id-auth
    authType="sign-in"
    [showTitle]="true"
    title="Custom Authentication Title"
    [disabled]="false"
    [customOptions]="{ enableGoogleLogin: true, enableAppleLogin: false }"
    (authStarted)="onAuthStarted()"
    (authSuccess)="onAuthSuccess()"
    (authError)="onAuthError($event)">
</orange-id-auth>
```

### With Environment Variable Configuration

```html
<orange-id-auth
    authType="sign-in"
    baseUrlEnvVar="ORANGE_ID_BASE_URL"
    authCallbackUrlEnvVar="ORANGE_ID_AUTH_CALLBACK_URL"
    tenantIdEnvVar="ORANGE_ID_TENANT_ID"
    subscriptionKeyEnvVar="ORANGE_ID_SUBSCRIPTION_KEY"
    walletConnectIdEnvVar="ORANGE_ID_WALLET_CONNECT_ID"
    [customOptions]="{ enableGoogleLogin: true, enableAppleLogin: false }"
    (authStarted)="onAuthStarted()"
    (authSuccess)="onAuthSuccess()"
    (authError)="onAuthError($event)">
</orange-id-auth>
```

## Component Properties

### Inputs

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `authType` | `'sign-in' \| 'sign-up'` | `'sign-in'` | Determines the authentication flow type |
| `showTitle` | `boolean` | `true` | Whether to display the section title |
| `title` | `string` | `''` | Custom title text (overrides default) |
| `customOptions` | `Partial<OrangeIdAuthOptions>` | `{}` | Custom authentication options |
| `baseUrlEnvVar` | `string` | `'ORANGE_ID_BASE_URL'` | Environment variable name for Orange ID base URL |
| `authCallbackUrlEnvVar` | `string` | `'ORANGE_ID_AUTH_CALLBACK_URL'` | Environment variable name for authentication callback URL |
| `tenantIdEnvVar` | `string` | `'ORANGE_ID_TENANT_ID'` | Environment variable name for tenant ID |
| `subscriptionKeyEnvVar` | `string` | `'ORANGE_ID_SUBSCRIPTION_KEY'` | Environment variable name for subscription key |
| `walletConnectIdEnvVar` | `string` | `'ORANGE_ID_WALLET_CONNECT_ID'` | Environment variable name for WalletConnect ID |
| `disabled` | `boolean` | `false` | Disables all authentication buttons |

### Outputs

| Event | Type | Description |
|-------|------|-------------|
| `authStarted` | `EventEmitter<void>` | Emitted when authentication process begins |
| `authSuccess` | `EventEmitter<void>` | Emitted when authentication starts successfully |
| `authError` | `EventEmitter<OrangeIdAuthError>` | Emitted when authentication fails |

## Authentication Options

The `customOptions` input accepts a partial `OrangeIdAuthOptions` object:

```typescript
interface OrangeIdAuthOptions {
    enableWalletConnect?: boolean;
    enableAppleLogin?: boolean;
    enableGoogleLogin?: boolean;
    enableEmailLogin?: boolean;
}
```

## Error Handling

The component emits `OrangeIdAuthError` objects with the following structure:

```typescript
interface OrangeIdAuthError {
    message: string;
    type: 'error' | 'warning' | 'info';
}
```

## Implementation Examples

### Sign-In Page

```typescript
import { Component } from '@angular/core';
import { OrangeIdAuthComponent, OrangeIdAuthError } from 'app/shared/components/orange-id-auth/orange-id-auth.component';

@Component({
    selector: 'app-sign-in',
    template: `
        <orange-id-auth
            authType="sign-in"
            [disabled]="isConnecting"
            (authStarted)="onAuthStarted()"
            (authSuccess)="onAuthSuccess()"
            (authError)="onAuthError($event)">
        </orange-id-auth>
    `,
    imports: [OrangeIdAuthComponent]
})
export class SignInComponent {
    isConnecting = false;

    onAuthStarted(): void {
        this.isConnecting = true;
    }

    onAuthSuccess(): void {
        // Authentication process started successfully
        // The callback component will handle the rest
    }

    onAuthError(error: OrangeIdAuthError): void {
        this.isConnecting = false;
        console.error('Authentication error:', error.message);
        // Handle error (show toast, alert, etc.)
    }
}
```

### Sign-Up Page

```typescript
import { Component } from '@angular/core';
import { OrangeIdAuthComponent, OrangeIdAuthError } from 'app/shared/components/orange-id-auth/orange-id-auth.component';

@Component({
    selector: 'app-sign-up',
    template: `
        <orange-id-auth
            authType="sign-up"
            [disabled]="isConnecting"
            (authStarted)="onAuthStarted()"
            (authSuccess)="onAuthSuccess()"
            (authError)="onAuthError($event)">
        </orange-id-auth>
    `,
    imports: [OrangeIdAuthComponent]
})
export class SignUpComponent {
    isConnecting = false;

    onAuthStarted(): void {
        this.isConnecting = true;
    }

    onAuthSuccess(): void {
        // Authentication process started successfully
    }

    onAuthError(error: OrangeIdAuthError): void {
        this.isConnecting = false;
        console.error('Authentication error:', error.message);
    }
}
```

### Custom Configuration

```typescript
@Component({
    template: `
        <orange-id-auth
            authType="sign-in"
            [showTitle]="false"
            [customOptions]="authOptions"
            (authError)="onAuthError($event)">
        </orange-id-auth>
    `
})
export class CustomAuthComponent {
    authOptions = {
        enableGoogleLogin: true,
        enableAppleLogin: true,
        enableEmailLogin: false,
        enableWalletConnect: false
    };

    onAuthError(error: OrangeIdAuthError): void {
        // Custom error handling
    }
}
```

## Styling

The component uses Angular Material's FAB (Floating Action Button) components and includes custom SCSS for enhanced styling. You can override the styles by targeting the `.orange-id-auth` class:

```scss
.orange-id-auth {
    .mat-mdc-fab {
        // Custom button styles
    }
    
    .mat-mdc-progress-spinner {
        // Custom spinner styles
    }
}
```

## Dependencies

The component requires the following Angular Material modules:
- `MatButtonModule`
- `MatIconModule`
- `MatProgressSpinnerModule`
- `MatTooltipModule`

## Service Integration

The component uses the `OrangeIdService` for authentication logic. Make sure the service is properly configured in your application:

```typescript
// In your environment configuration
export const environment = {
    orangeId: {
        baseUrl: 'https://your-orange-id-endpoint.com',
        authCallbackUrl: 'https://your-app.com/auth/callback',
        tenantId: 'your-tenant-id',
        subscriptionKey: 'your-subscription-key'
    }
};
```

## Callback Handling

After successful authentication initiation, users are redirected to Orange ID and then back to your callback URL. Make sure you have a callback component that handles the authentication response:

```typescript
// In your callback component
import { OrangeIdService } from 'app/shared/components/orange-id-auth';

@Component({...})
export class AuthCallbackComponent {
    constructor(private orangeIdService: OrangeIdService) {
        this.handleCallback();
    }

    private handleCallback(): void {
        this.orangeIdService.handleAuthCallback().subscribe({
            next: (success) => {
                if (success) {
                    // Redirect to dashboard or intended page
                } else {
                    // Handle authentication failure
                }
            },
            error: (error) => {
                // Handle callback error
            }
        });
    }
}
```

## Best Practices

1. **Error Handling**: Always implement proper error handling for the `authError` event
2. **Loading States**: Use the `disabled` input to prevent multiple simultaneous authentication attempts
3. **User Feedback**: Provide clear feedback to users during the authentication process
4. **Accessibility**: The component includes proper ARIA labels and tooltips
5. **Responsive Design**: The component is designed to work on both desktop and mobile devices

## Troubleshooting

### Common Issues

1. **Authentication Not Starting**: Check that the Orange ID service is properly configured
2. **Callback Not Working**: Ensure the callback URL is correctly configured in your Orange ID settings
3. **Styling Issues**: Make sure Angular Material themes are properly imported
4. **Import Errors**: Verify that all required modules are imported in your component

### Debug Mode

Enable debug logging by setting the appropriate environment variable or service configuration.

## Examples

Complete working examples are available in the `examples/` folder:

- **Sample Sign-In Page**: Full sign-in page implementation (`examples/sign-in/`)
- **Sample Sign-Up Page**: Full sign-up page implementation (`examples/sign-up/`)
- **Example Usage Component**: Various configuration examples (`example-usage/`)

See `examples/README.md` for detailed information on how to use these examples.

## Support

For issues related to the Orange ID authentication component, please check:
1. The Orange ID service configuration
2. Network connectivity to Orange ID endpoints
3. Browser console for any JavaScript errors
4. Angular Material module imports
5. The examples folder for working implementations

## Version History

- **v1.0.0**: Initial release with Google, Apple, and Email authentication support
- **v1.1.0**: Added comprehensive examples and documentation
