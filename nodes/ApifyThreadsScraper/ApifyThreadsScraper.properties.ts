import { IExecuteFunctions, INodeProperties, NodeOperationError } from 'n8n-workflow';

function getFixedCollectionParam(
	context: IExecuteFunctions,
	paramName: string,
	itemIndex: number,
	optionName: string,
	transformType: 'passthrough' | 'mapValues',
): Record<string, any> {
	const param = context.getNodeParameter(paramName, itemIndex, {}) as { [key: string]: any[] };
	if (!param?.[optionName]?.length) return {};

	let result = param[optionName];
	if (transformType === 'mapValues') {
		result = result.map((item: any) => item.value).filter((value: any) => value !== '');
	}
	return result.length ? { [paramName]: result } : {};
}

function getJsonParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	try {
		const rawValue = context.getNodeParameter(paramName, itemIndex);
		if (typeof rawValue === 'string' && rawValue.trim() === '') {
			return {};
		}
		return { [paramName]: typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue };
	} catch (error) {
		throw new NodeOperationError(
			context.getNode(),
			`Invalid JSON in parameter "${paramName}": ${(error as Error).message}`,
			{ itemIndex },
		);
	}
}

function getOptionalParam(context: IExecuteFunctions, paramName: string, itemIndex: number): Record<string, any> {
	const value = context.getNodeParameter(paramName, itemIndex);
	return value !== undefined && value !== null && value !== '' ? { [paramName]: value } : {};
}

export function buildActorInput(context: IExecuteFunctions, itemIndex: number): Record<string, any> {
	return {
		// Profiles (usernames)
		...getFixedCollectionParam(context, 'usernames', itemIndex, 'values', 'mapValues'),
		// Search keywords (searchQueries)
		...getFixedCollectionParam(context, 'searchQueries', itemIndex, 'values', 'mapValues'),
		// Threads URLs (startUrls)
		...getFixedCollectionParam(context, 'startUrls', itemIndex, 'items', 'passthrough'),
		// Max posts per source (maxPostsPerSource)
		maxPostsPerSource: context.getNodeParameter('maxPostsPerSource', itemIndex),
		// Search results (searchSort)
		...getOptionalParam(context, 'searchSort', itemIndex),
		// Only posts newer than (oldestPostDate)
		...getOptionalParam(context, 'oldestPostDate', itemIndex),
		// Include profile info (includeProfileInfo)
		includeProfileInfo: context.getNodeParameter('includeProfileInfo', itemIndex),
		// Include replies for post URLs (includeReplies)
		includeReplies: context.getNodeParameter('includeReplies', itemIndex),
		// Proxy configuration (proxyConfiguration)
		...getJsonParam(context, 'proxyConfiguration', itemIndex),
	};
}

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const actorProperties: INodeProperties[] = [
  {
    "displayName": "Profiles",
    "name": "usernames",
    "description": "Threads usernames, @handles or profile URLs. The scraper collects each profile's posts, newest first. One per line.",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": "",
            "placeholder": "@zuck"
          }
        ]
      }
    ]
  },
  {
    "displayName": "Search keywords",
    "name": "searchQueries",
    "description": "Keywords or hashtags to search on Threads. Threads shows logged-out visitors about 10 to 40 posts per keyword.",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "values",
        "displayName": "Values",
        "values": [
          {
            "displayName": "Value",
            "name": "value",
            "type": "string",
            "default": "",
            "placeholder": "web scraping"
          }
        ]
      }
    ]
  },
  {
    "displayName": "Threads URLs",
    "name": "startUrls",
    "description": "Any mix of profile URLs (threads.com/@name), post URLs (threads.com/@name/post/...) and search URLs (threads.com/search?q=...). A post URL returns the post and its top replies.",
    "required": false,
    "default": {},
    "type": "fixedCollection",
    "typeOptions": {
      "multipleValues": true
    },
    "options": [
      {
        "name": "items",
        "displayName": "items",
        "values": [
          {
            "displayName": "item",
            "name": "url",
            "type": "string",
            "default": ""
          }
        ]
      }
    ]
  },
  {
    "displayName": "Max posts per source",
    "name": "maxPostsPerSource",
    "description": "How many posts to collect from each profile, keyword or post (replies).",
    "required": false,
    "default": 50,
    "type": "number",
    "typeOptions": {
      "minValue": 1,
      "maxValue": 10000
    }
  },
  {
    "displayName": "Search results",
    "name": "searchSort",
    "description": "Which search results to collect for keywords: Top, Recent, or both merged (more posts).",
    "required": false,
    "default": "both",
    "type": "options",
    "options": [
      {
        "name": "Top + Recent (most posts)",
        "value": "both"
      },
      {
        "name": "Top",
        "value": "top"
      },
      {
        "name": "Recent",
        "value": "recent"
      }
    ]
  },
  {
    "displayName": "Only posts newer than",
    "name": "oldestPostDate",
    "description": "Skip posts published before this date: an absolute date (2025-01-31) or a relative one (7 days, 3 months). For profiles the scraper stops as soon as it reaches older posts.",
    "required": false,
    "default": "",
    "type": "string",
    "placeholder": "YYYY-MM-DD"
  },
  {
    "displayName": "Include profile info",
    "name": "includeProfileInfo",
    "description": "Add one row per profile with followers, bio, bio links, verified badge and profile picture. Charged per profile.",
    "required": false,
    "default": false,
    "type": "boolean"
  },
  {
    "displayName": "Include replies for post URLs",
    "name": "includeReplies",
    "description": "For post URLs, also collect the top replies that Threads shows logged-out visitors.",
    "required": false,
    "default": true,
    "type": "boolean"
  },
  {
    "displayName": "Proxy configuration",
    "name": "proxyConfiguration",
    "description": "Apify Proxy (on by default) spreads requests over many IPs, because Threads rate-limits single IPs quickly. Switch to the RESIDENTIAL group if many requests still fail.",
    "required": false,
    "default": "{\"useApifyProxy\":true}",
    "placeholder": "{\"useApifyProxy\":true}",
    "type": "json"
  }
];

export const properties: INodeProperties[] = [...actorProperties, ...authenticationProperties];
